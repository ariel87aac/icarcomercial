import { Paginated } from '../../../compartido/modelos';

export type ChangeRequestStatus = 'PENDIENTE' | 'RESUELTA';

export interface OrderChangeRequest {
  id: string;
  orderId: string;
  orderCode: string;
  customerName: string;
  message: string;
  status: ChangeRequestStatus;
  response: string | null;
  createdAt: string;
  resolvedAt: string | null;
  resolvedByName: string | null;
}

export interface ChangeRequestPage extends Paginated<OrderChangeRequest> {
  summary: { total: number; pending: number; resolved: number };
}
