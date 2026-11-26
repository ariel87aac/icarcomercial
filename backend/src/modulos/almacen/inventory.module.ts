import { TrackingModule } from '../seguimiento-mensajeria/tracking.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductPresentation } from '../productos/catalogo/entidades/product-presentation.entity';
import { OrderDetail } from '../pedidos/entidades/order-detail.entity';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { InventoryMovement } from './entidades/inventory-movement.entity';
import { InventoryReservation } from './entidades/inventory-reservation.entity';
import { Stock } from './entidades/stock.entity';
import { StockReplenishmentRequest } from './entidades/stock-replenishment-request.entity';
import { StockReplenishmentRequestDetail } from './entidades/stock-replenishment-request-detail.entity';
import { ProductionArea } from '../produccion/entidades/production-area.entity';
import { StockReplenishmentRequestService } from './stock-replenishment-request.service';
import { InventoryKardexController } from './reportes/inventory-kardex.controller';
import { InventoryKardexService } from './reportes/inventory-kardex.service';
import { StockReportController } from './reportes/stock-report.controller';
import { StockReportService } from './reportes/stock-report.service';
import { ProductionDelivery } from '../produccion/entidades/production-delivery.entity';
import { WarehouseReturnOrder } from '../distribucion/entidades/warehouse-return-order.entity';
import { ReceiptReportController } from './reportes/receipt-report.controller';
import { ReceiptReportService } from './reportes/receipt-report.service';

@Module({
  imports: [TrackingModule, TypeOrmModule.forFeature([
    Stock,
    InventoryMovement,
    InventoryReservation,
    ProductPresentation,
    OrderDetail,
    ProductionArea,
    StockReplenishmentRequest,
    StockReplenishmentRequestDetail,
    ProductionDelivery,
    WarehouseReturnOrder,
  ])],
  controllers: [InventoryController, InventoryKardexController, StockReportController, ReceiptReportController],
  providers: [InventoryService, StockReplenishmentRequestService, InventoryKardexService, StockReportService, ReceiptReportService],
  exports: [InventoryService, StockReplenishmentRequestService, TypeOrmModule],
})
export class InventoryModule {}
