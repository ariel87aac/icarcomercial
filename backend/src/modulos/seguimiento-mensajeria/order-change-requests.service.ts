import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { paginate } from '../../compartido/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../compartido/interfaces/authenticated-user.interface';
import { AuditEvent } from '../seguridad/auditoria/entidades/audit-event.entity';
import { ChangeRequestQueryDto } from './dto/change-request-query.dto';

export interface ChangeRequestView {
  id: string;
  orderId: string;
  orderCode: string;
  customerName: string;
  message: string;
  status: 'PENDIENTE' | 'RESUELTA';
  response: string | null;
  createdAt: Date;
  resolvedAt: Date | null;
  resolvedByName: string | null;
}

const columns = `r.id, r.pedido_id AS "orderId", o.codigo AS "orderCode",
  c.nombre_razon_social AS "customerName", r.mensaje AS message, r.estado AS status,
  r.respuesta AS response, r.created_at AS "createdAt", r.resuelto_at AS "resolvedAt",
  u.nombre AS "resolvedByName"`;
const joins = `FROM solicitudes_cambio_pedido r JOIN pedidos o ON o.id=r.pedido_id
  JOIN clientes c ON c.id=o.cliente_id LEFT JOIN usuarios u ON u.id=r.resuelto_por`;
const searchWhere = `(o.codigo ILIKE $1 OR c.nombre_razon_social ILIKE $1 OR r.mensaje ILIKE $1)`;
const ordering = `ORDER BY (r.estado='PENDIENTE') DESC, r.created_at DESC, r.id DESC`;

@Injectable()
export class OrderChangeRequestsService {
  constructor(private readonly dataSource: DataSource) {}

  legacyList(): Promise<ChangeRequestView[]> {
    return this.dataSource.query(`SELECT ${columns} ${joins} ${ordering} LIMIT 200`);
  }

  async list(query: ChangeRequestQueryDto) {
    const pattern = `%${(query.search ?? '').replace(/[\\%_]/g, '\\$&')}%`;
    const [rows, totals] = await Promise.all([
      this.dataSource.query<ChangeRequestView[]>(`SELECT ${columns} ${joins}
        WHERE ${searchWhere} AND ($2::varchar IS NULL OR r.estado=$2)
        ${ordering} LIMIT $3 OFFSET $4`, [pattern, query.status ?? null, query.limit, (query.page - 1) * query.limit]),
      this.dataSource.query<Array<{ total: number; pending: number; resolved: number }>>(`SELECT count(*)::int AS total,
        count(*) FILTER (WHERE r.estado='PENDIENTE')::int AS pending,
        count(*) FILTER (WHERE r.estado='RESUELTA')::int AS resolved ${joins} WHERE ${searchWhere}`, [pattern]),
    ]);
    const summary = totals[0];
    const total = query.status === 'PENDIENTE' ? summary.pending : query.status === 'RESUELTA' ? summary.resolved : summary.total;
    return { ...paginate(rows, total, query.page, query.limit), summary };
  }

  async findOne(id: string): Promise<ChangeRequestView> {
    const [item] = await this.dataSource.query<ChangeRequestView[]>(`SELECT ${columns} ${joins} WHERE r.id=$1`, [id]);
    if (!item) throw new NotFoundException('La solicitud no existe');
    return item;
  }

  async resolve(id: string, response: string, actor: AuthenticatedUser): Promise<{ resolved: true }> {
    const trimmed = response.trim();
    if (trimmed.length < 5 || trimmed.length > 1000) {
      throw new BadRequestException('La resolución debe contener entre 5 y 1000 caracteres');
    }
    return this.dataSource.transaction(async manager => {
      const [rows] = await manager.query(`UPDATE solicitudes_cambio_pedido SET estado='RESUELTA', respuesta=$2,
        resuelto_por=$3, resuelto_at=now() WHERE id=$1 AND estado='PENDIENTE' RETURNING id`, [id, trimmed, actor.id]);
      if (!rows.length) throw new ConflictException('La solicitud no existe o ya fue resuelta. Actualice la bandeja.');
      const audit = manager.getRepository(AuditEvent);
      await audit.save(audit.create({ userId: actor.id, module: 'orders', action: 'RESOLVER_SOLICITUD_CAMBIO',
        entity: 'solicitudes_cambio_pedido', entityId: id, result: 'EXITOSO', metadata: { response: trimmed } }));
      return { resolved: true };
    });
  }
}
