import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { join } from 'node:path';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../compartido/interfaces/authenticated-user.interface';
import { createIcarPdfReport } from '../../../compartido/reportes/icar-pdf-report';
import { ProductCategory } from '../../productos/catalogo/entidades/product-category.entity';
import { ProductLine } from '../../productos/catalogo/entidades/product-line.entity';
import { Product } from '../../productos/catalogo/entidades/product.entity';
import { AuditService } from '../../seguridad/auditoria/audit.service';
import { Stock } from '../entidades/stock.entity';
import { StockFilters, stockQuery } from '../stock-query';
import { buildStockReportOptions, StockReport } from './stock-report-options';

@Injectable()
export class StockReportService {
  constructor(
    @InjectRepository(Stock) private readonly stocks: Repository<Stock>,
    private readonly audit: AuditService,
  ) {}

  async report(query: StockFilters, actor: AuthenticatedUser): Promise<StockReport> {
    const filters = { ...query, onlyWithStock: query.onlyWithStock ?? true };
    const generatedAt = new Date();
    const [stocks, category, line, product] = await Promise.all([
      stockQuery(this.stocks, filters).getMany(),
      query.categoryId ? this.stocks.manager.findOneBy(ProductCategory, { id: query.categoryId }) : null,
      query.productLineId ? this.stocks.manager.findOneBy(ProductLine, { id: query.productLineId }) : null,
      query.productId ? this.stocks.manager.findOneBy(Product, { id: query.productId }) : null,
    ]);
    return {
      generatedAt, generatedBy: actor.name,
      filters: [
        filters.onlyWithStock ? 'Con existencia física o reservas' : 'Todos los saldos registrados',
        `Búsqueda: ${query.q || 'Sin restricción'}`,
        `Categoría: ${query.categoryId ? category?.name ?? 'No encontrada' : 'Todas'}`,
        `Línea: ${query.productLineId ? line?.name ?? 'No encontrada' : 'Todas'}`,
        ...(query.productId ? [`Producto: ${product?.name ?? 'No encontrado'}`] : []),
        ...(query.status ? [`Estado de presentación: ${query.status}`] : []),
      ],
      items: stocks.map(stock => ({
        productId: stock.presentation.productId, productCode: stock.presentation.product.code,
        productName: stock.presentation.product.name, presentation: stock.presentation.description,
        category: stock.presentation.product.category?.name ?? 'Sin categoría',
        productLine: stock.presentation.product.productLine?.name ?? 'Sin línea',
        unit: stock.presentation.unit.abbreviation,
        physical: Number(stock.physicalQuantity), reserved: Number(stock.reservedQuantity),
      })),
    };
  }

  async export(query: StockFilters, actor: AuthenticatedUser) {
    const report = await this.report(query, actor);
    const content = await createIcarPdfReport(buildStockReportOptions(report, join(process.cwd(), 'assets', 'icar-logo.jpg')));
    await this.audit.record({
      userId: actor.id, module: 'inventory', action: 'EXPORTAR_EXISTENCIAS', entity: 'existencias',
      result: 'EXITOSO', metadata: { format: 'PDF', filters: report.filters, count: report.items.length },
    });
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/La_Paz' }).format(report.generatedAt);
    return { content, mime: 'application/pdf', filename: `icar-existencias-${date}.pdf` };
  }
}
