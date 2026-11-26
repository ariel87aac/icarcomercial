import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { join } from 'node:path';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../compartido/interfaces/authenticated-user.interface';
import { createIcarPdfReport } from '../../../compartido/reportes/icar-pdf-report';
import { ProductionDelivery } from '../../produccion/entidades/production-delivery.entity';
import { WarehouseReturnOrder } from '../../distribucion/entidades/warehouse-return-order.entity';
import { AuditService } from '../../seguridad/auditoria/audit.service';
import { ReceiptReportQueryDto, validateReceiptRange } from './receipt-report.dto';
import { productionReceiptRecord, routeReturnRecord } from './receipt-report-mappers';
import { buildReceiptReportOptions } from './receipt-report-options';
import { ReceiptReport, ReceiptReportKind } from './receipt-report.types';

@Injectable()
export class ReceiptReportService {
  constructor(
    @InjectRepository(ProductionDelivery) private readonly deliveries: Repository<ProductionDelivery>,
    @InjectRepository(WarehouseReturnOrder) private readonly returns: Repository<WarehouseReturnOrder>,
    private readonly audit: AuditService,
  ) {}

  async productionReport(query: ReceiptReportQueryDto, actor: AuthenticatedUser): Promise<ReceiptReport> {
    validateReceiptRange(query);
    const records = await this.deliveries.createQueryBuilder('delivery')
      .innerJoinAndSelect('delivery.consolidatedDetail', 'detail')
      .innerJoinAndSelect('detail.consolidation', 'productionOrder')
      .innerJoinAndSelect('detail.product', 'product')
      .leftJoinAndSelect('detail.productionArea', 'area')
      .leftJoinAndSelect('detail.presentation', 'presentation')
      .leftJoinAndSelect('presentation.unit', 'unit')
      .innerJoinAndSelect('detail.baseUnit', 'baseUnit')
      .innerJoinAndSelect('delivery.deliveredBy', 'deliveredBy')
      .leftJoinAndSelect('delivery.receivedBy', 'receivedBy')
      .where("CAST(delivery.deliveredAt AT TIME ZONE 'America/La_Paz' AS date) BETWEEN :from AND :to", query)
      .orderBy('delivery.deliveredAt', 'ASC').addOrderBy('delivery.id', 'ASC')
      .getMany();
    return {
      kind: 'production', ...query, generatedAt: new Date(), generatedBy: actor.name,
      records: records.map(productionReceiptRecord),
    };
  }

  async returnsReport(query: ReceiptReportQueryDto, actor: AuthenticatedUser): Promise<ReceiptReport> {
    validateReceiptRange(query);
    const records = await this.returns.createQueryBuilder('returnOrder')
      .innerJoinAndSelect('returnOrder.route', 'route')
      .innerJoinAndSelect('route.zone', 'zone')
      .innerJoinAndSelect('route.vehicle', 'vehicle')
      .innerJoinAndSelect('returnOrder.createdBy', 'createdBy')
      .leftJoinAndSelect('returnOrder.receivedBy', 'receivedBy')
      .leftJoinAndSelect('returnOrder.details', 'detail')
      .leftJoinAndSelect('detail.stock', 'stock')
      .leftJoinAndSelect('stock.presentation', 'presentation')
      .leftJoinAndSelect('presentation.product', 'product')
      .leftJoinAndSelect('presentation.unit', 'unit')
      .where("CAST(returnOrder.createdAt AT TIME ZONE 'America/La_Paz' AS date) BETWEEN :from AND :to", query)
      .orderBy('returnOrder.createdAt', 'ASC').addOrderBy('returnOrder.id', 'ASC')
      .addOrderBy('product.code', 'ASC').addOrderBy('presentation.description', 'ASC')
      .addOrderBy('detail.id', 'ASC').getMany();
    return {
      kind: 'returns', ...query, generatedAt: new Date(), generatedBy: actor.name,
      records: records.map(routeReturnRecord),
    };
  }

  async export(kind: ReceiptReportKind, query: ReceiptReportQueryDto, actor: AuthenticatedUser) {
    const report = kind === 'production' ? await this.productionReport(query, actor) : await this.returnsReport(query, actor);
    const content = await createIcarPdfReport(buildReceiptReportOptions(report, join(process.cwd(), 'assets', 'icar-logo.jpg')));
    const production = kind === 'production';
    await this.audit.record({
      userId: actor.id, module: 'inventory',
      action: production ? 'EXPORTAR_ENTREGAS_PRODUCCION' : 'EXPORTAR_RETORNOS_RECORRIDO',
      entity: production ? 'entregas_produccion' : 'ordenes_retorno_almacen', result: 'EXITOSO',
      metadata: { format: 'PDF', from: query.from, to: query.to, count: report.records.length },
    });
    return {
      content, mime: 'application/pdf',
      filename: `icar-${production ? 'entregas-produccion' : 'retornos-recorrido'}-${query.from}-${query.to}.pdf`,
    };
  }
}
