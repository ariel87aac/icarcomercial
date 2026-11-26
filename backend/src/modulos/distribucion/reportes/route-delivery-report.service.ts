import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { AuthenticatedUser } from '../../../compartido/interfaces/authenticated-user.interface';
import { createIcarPdfReport } from '../../../compartido/reportes/icar-pdf-report';
import { AuditService } from '../../seguridad/auditoria/audit.service';
import { DistributionRoute } from '../entidades/distribution-route.entity';
import { buildRouteDeliveryReport } from './route-delivery-report';

@Injectable()
export class RouteDeliveryReportService {
  constructor(private readonly dataSource: DataSource, private readonly audit: AuditService) {}

  async export(routeId: string, actor: AuthenticatedUser) {
    if (!actor.permissions.some(permission => ['distribution.routes.read', 'distribution.routes.assigned.read'].includes(permission))) {
      throw new ForbiddenException('No cuenta con permisos para consultar reportes de reparto');
    }
    const route = await this.dataSource.getRepository(DistributionRoute).findOne({
      where: { id: routeId }, relations: {
        responsibles: true, deliveries: { order: true, result: true },
      },
    });
    if (!route) throw new NotFoundException('Ruta no encontrada');
    const canReadAll = actor.permissions.includes('distribution.routes.read')
      || actor.roles.some(role => ['ADMINISTRADOR', 'COMERCIALIZACION'].includes(role));
    if (!canReadAll && !route.responsibles.some(item => item.userId === actor.id)) {
      throw new ForbiddenException('La ruta no está asignada al usuario');
    }
    const content = await createIcarPdfReport(buildRouteDeliveryReport({
      route, generatedBy: actor.name, generatedAt: new Date(),
      logoPath: join(process.cwd(), 'assets', 'icar-logo.jpg'),
    }));
    await this.audit.record({
      userId: actor.id, module: 'distribution', action: 'EXPORTAR_REPORTE_REPARTO',
      entity: 'rutas_distribucion', entityId: route.id, result: 'EXITOSO',
      metadata: { routeCode: route.code, status: route.status, deliveryCount: route.deliveries.length },
    });
    const code = route.code.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    return { filename: `icar-reparto-${code}.pdf`, mime: 'application/pdf', content };
  }
}
