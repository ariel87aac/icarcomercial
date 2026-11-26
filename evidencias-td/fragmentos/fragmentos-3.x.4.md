# Fragmentos de código para los apartados 3.x.4

Código de HEAD `fbad7a8`. Los fragmentos se numeran de 3.1 a 3.18; cada ID reúne entre 15 y 35 líneas de código. Cuando una operación cruza archivos, sus bloques se mantienen separados y cada uno conserva su fuente. Las diferencias editoriales se detallan en [INFORME.md](INFORME.md).

## Iteración 1

### 3.2.4.1 Backend

**Fragmento 3.1. Verificación de permisos y alcance del cliente en la API.**

```ts
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const allowed = required.every((permission) => request.user?.permissions.includes(permission));
    if (allowed) return true;
// ...
    throw new ForbiddenException('No cuenta con permisos para realizar esta operación');
  }
```

*Fuente: backend/src/compartido/guardias/permissions.guard.ts, líneas 17–25, 36–37, commit 6e3ca61.*

```ts
  async findOne(id: string, actor?: AuthenticatedUser): Promise<Customer> {
      if (actor?.type === UserType.CUSTOMER && actor.customerId !== id) {
        throw new NotFoundException('Cliente no encontrado');
      }
      const customer = await this.customerRepository.findOne({
        where: { id },
        relations: {
          addresses: { zone: true, distributionDay: true },
          userLinks: { user: true },
        },
        order: { addresses: { isPrimary: 'DESC', createdAt: 'ASC' } },
      });
      if (!customer) throw new NotFoundException('Cliente no encontrado');
      return customer;
    }
```

*Fuente: backend/src/modulos/clientes/customers.01-findAll.ts, líneas 58–72, commit d0e29b0.*

En canActivate se leen los permisos requeridos mediante reflector.getAllAndOverride y se exige que todos estén en los permisos efectivos del usuario; en caso contrario se lanza ForbiddenException. En findOne se compara el identificador solicitado con customerId y se responde con NotFoundException cuando una cuenta de cliente intenta consultar otro registro.

**Fragmento 3.2. Baja lógica del domicilio y selección del domicilio predeterminado.**

```ts
      await this.dataSource.transaction(async (manager) => {
        const repository = manager.getRepository(CustomerAddress);
        if (dto.isPrimary && nextStatus === RecordStatus.ACTIVE) {
          await repository.update({ customerId, isPrimary: true }, { isPrimary: false });
        }
        Object.assign(address, {
          ...dto,
          status: nextStatus,
          isPrimary: nextStatus === RecordStatus.INACTIVE ? false : dto.isPrimary ?? address.isPrimary,
// ...
        });
        await repository.save(address);
        const primaryExists = await repository.exists({
          where: { customerId, isPrimary: true, status: RecordStatus.ACTIVE },
        });
        if (!primaryExists) {
          const replacement = await repository.findOne({
            where: { customerId, status: RecordStatus.ACTIVE },
            order: { createdAt: 'ASC' },
          });
          if (replacement) await repository.update(replacement.id, { isPrimary: true });
        }
      });
// ...
      await this.auditService.record({
        userId: actor.id,
        module: 'customers',
        action: statusChanged
          ? dto.status === 'ACTIVO'
            ? 'ACTIVAR_DOMICILIO'
            : 'DESACTIVAR_DOMICILIO'
          : 'ACTUALIZAR_DOMICILIO',
// ...
      });
```

*Fuente: backend/src/modulos/clientes/customers.04-updateAccount.ts, líneas 135–143, 146–158, 164–171, 182, commit d0e29b0.*

Se guarda CustomerAddress con el nuevo estado y se desmarca isPrimary cuando el domicilio queda inactivo. Si no existe otro predeterminado activo, se selecciona el domicilio activo más antiguo y se actualiza mediante repository.update. Después de la transacción se registra la acción con auditService.record.

### 3.2.4.2 Frontend

**Fragmento 3.3. Navegación según permisos en el frontend.**

```html
      <nav>
        <span class="nav-caption">Gestión</span>
        @for (item of navigation; track item.id) { @if (can(item.permission)) { <button type="button" [class.active]="activeSection() === item.id" (click)="selectSection(item.id)"><i [class]="item.icon"></i><span>{{ item.label }}</span></button> } }
        @if (hasConfigurationAccess()) {
          <button type="button" class="nav-group-toggle" [class.group-active]="isConfigurationSection()" [attr.aria-expanded]="configurationOpen() || isConfigurationSection()" aria-controls="configuration-menu" (click)="toggleConfiguration()"><i class="pi pi-cog"></i><span>Configuraciones</span><i [class]="configurationOpen() || isConfigurationSection() ? 'pi pi-chevron-up nav-chevron' : 'pi pi-chevron-down nav-chevron'"></i></button>
          @if (configurationOpen() || isConfigurationSection()) { <div id="configuration-menu" class="nav-submenu">@for (item of configurationNavigation; track item.id) { @if (can(item.permission)) { <button type="button" [class.active]="activeSection() === item.id" (click)="selectSection(item.id)"><i [class]="item.icon"></i><span>{{ item.label }}</span></button> } }</div> }
        }
      </nav>
      <div class="sidebar__footer">
        <div class="user-avatar">{{ auth.user()?.name?.slice(0, 2)?.toUpperCase() }}</div>
        <div><strong>{{ auth.user()?.name }}</strong><small>{{ auth.user()?.roles?.join(' · ') }}</small></div>
        <button type="button" class="icon-button" title="Cerrar sesión" aria-label="Cerrar sesión" (click)="logout()"><i class="pi pi-sign-out"></i></button>
      </div>
    </aside>
    @if (sidebarOpen()) { <button type="button" class="sidebar-backdrop" aria-label="Cerrar menú" (click)="sidebarOpen.set(false)"></button> }
```

*Fuente: frontend/src/app/aplicacion.component.html, líneas 85–99, commit 04d9f76.*

Se consulta can(item.permission) antes de mostrar cada botón de navegación y se usa hasConfigurationAccess para mostrar el grupo Configuraciones. Al seleccionar una opción visible se invoca selectSection; el acceso al backend conserva su propia verificación de permisos.

## Iteración 2

### 3.3.4.1 Backend

**Fragmento 3.4. Confirmación del pedido: reserva total y cobertura sin duplicar.**

```ts
    await workflowTransaction(this.dataSource, async (manager) => {
// ...
        const stock = await manager
          .getRepository(Stock)
          .createQueryBuilder('stock')
          .setLock('pessimistic_write')
          .where('stock.presentationId = :presentationId', { presentationId: item.presentation.id })
          .getOneOrFail();
        const available = Math.max(0, Number(stock.physicalQuantity) - Number(stock.reservedQuantity));
        const reserved = Math.min(item.quantity, available);
        const pending = item.quantity - reserved;
        stock.reservedQuantity = (Number(stock.reservedQuantity) + item.quantity).toFixed(3);
        await manager.getRepository(Stock).save(stock);
// ...
        await manager.getRepository(InventoryReservation).save(
          manager.getRepository(InventoryReservation).create({
            orderDetailId: detail.id,
            stockId: stock.id,
            quantity: item.quantity.toFixed(3),
            status: InventoryReservationStatus.ACTIVE,
// ...
          }),
        );
// ...
      await manager.getRepository(OrderHistory).save(
        manager.getRepository(OrderHistory).create({
          orderId: id,
          previousStatus,
          newStatus: OrderStatus.CONFIRMED,
// ...
        }),
      );
// ...
    });
```

*Fuente: backend/src/modulos/pedidos/infraestructura/typeorm-confirm-order.transaction.ts, líneas 28, 85–95, 102–107, 109–110, 123–127, 131–132, 157, commit d0e29b0.*

Se ejecuta workflowTransaction y se bloquea Stock antes de calcular la cobertura a partir de la existencia física y la cantidad ya reservada. Se incrementa la reserva por toda la cantidad solicitada y se persisten InventoryReservation y OrderHistory mediante el mismo manager. La reversión ante un error depende de la transacción invocada, cuyo envoltorio no se reproduce completo.

**Fragmento 3.5. Devolución y reenvío de una solicitud de abastecimiento.**

```ts
  async returnStockRequest(id: string, actor: ProductionActor, reason: string): Promise<void> {
    await workflowTransaction(this.dataSource, async (manager) => {
// ...
      if (!request) throw new ProductionError('missing', 'Solicitud de abastecimiento no encontrada');
      if (request.status !== StockReplenishmentRequestStatus.SENT) {
        throw new ProductionError(
          'conflict',
          'Solo una solicitud Enviada y aún no programada puede devolverse a Almacén',
        );
      }
      request.status = StockReplenishmentRequestStatus.DRAFT;
      request.sentById = null;
      request.sentAt = null;
      request.returnedById = actor.id;
      request.returnedAt = new Date();
      request.returnReason = reason;
// ...
      await repository.save(request);
// ...
    });
  }
```

*Fuente: backend/src/modulos/produccion/infraestructura/production-stock-requests.writer.ts, líneas 15–16, 23–35, 41, 55–56, commit d0e29b0.*

```ts
  async send(id: string, actor: AuthenticatedUser): Promise<StockReplenishmentRequest> {
      await this.dataSource.transaction(async (manager) => {
// ...
        if (request.status !== StockReplenishmentRequestStatus.DRAFT) {
          throw new ConflictException('Solo una solicitud en Borrador puede enviarse');
        }
// ...
        request.status = StockReplenishmentRequestStatus.SENT;
        request.sentById = actor.id;
        request.sentAt = new Date();
        await manager.getRepository(StockReplenishmentRequest).save(request);
      });
// ...
    }
```

*Fuente: backend/src/modulos/almacen/stock-replenishment-request.02-save.ts, líneas 94–95, 104–106, 137–141, 151, commit d0e29b0.*

En returnStockRequest se exige el estado SENT, se devuelve la solicitud a DRAFT y se registran responsable, fecha y motivo. En send se exige DRAFT y se persiste nuevamente SENT con su responsable y fecha, dentro de una transacción.

### 3.3.4.2 Frontend

**Fragmento 3.6. Carrito que conserva el borrador del pedido.**

```ts
  protected override loadActiveDraft(): void {
      const customerId = this.customerId();
      if (!customerId) return;
      const storedDraftId = this.cart.draftOrderId();
      this.draftLoading.set(true);
      let params = new HttpParams();
      if (this.auth.user()?.type === 'INTERNO') params = params.set('customerId', customerId);
      this.http.get<DraftCartOrder | null>('/api/pedidos/borrador-carrito', { params }).subscribe({
        next: (draft) => {
          if (this.customerId() !== customerId) return;
          this.draftLoading.set(false);
          if (!draft) {
            if (storedDraftId) {
              this.cart.clear();
              this.prepareCheckout();
            }
            return;
          }
          this.cart.loadDraft(draft.id, draft.code, draft.details);
          const activeAddresses = activeCustomerAddresses(this.currentCustomer());
          const addressId = activeAddresses.some((address) => address.id === draft.addressId)
            ? draft.addressId
            : defaultCustomerAddress(this.currentCustomer())?.id ?? '';
          this.checkoutForm.reset({
            addressId,
            requestedDate: draft.requestedDate,
            observations: draft.observations ?? '',
          });
          this.loadDeliveryOptions();
          this.cartDialog.set(true);
        },
// ...
      });
    }
```

*Fuente: frontend/src/app/modulos/productos/presentacion/paginas/catalogo/commercial-catalog.02-useNextAvailableDate.ts, líneas 35–65, 71–72, commit d0e29b0.*

En loadActiveDraft se consulta el borrador existente mediante borrador-carrito y se comprueba que la respuesta corresponda al cliente seleccionado. Se recuperan identificador, código y detalles con cart.loadDraft, se restauran domicilio, fecha y observaciones, y se abre el carrito.

## Iteración 3

### 3.4.4.1 Backend

**Fragmento 3.7. Requerimiento neto y emisión de la orden de producción.**

```ts
      const additional = roundForScale(existingPlan?.additionalQuantity ?? 0, group.decimalScale);
      const plannedQuantity = roundForScale(
        group.productionRequiredQuantity + group.stockRequestedQuantity + additional,
        group.decimalScale,
      );
// ...
          requestedQuantity: decimalForScale(group.requestedQuantity, group.decimalScale),
          warehouseCoveredQuantity: decimalForScale(group.warehouseCoveredQuantity, group.decimalScale),
          productionRequiredQuantity: decimalForScale(group.productionRequiredQuantity, group.decimalScale),
          stockRequestedQuantity: decimalForScale(group.stockRequestedQuantity, group.decimalScale),
          stockRequestDetailId: group.stockRequestDetailId,
          additionalProductionQuantity: decimalForScale(additional, group.decimalScale),
          plannedQuantity: decimalForScale(plannedQuantity, group.decimalScale),
          additionalProductionReason: additional > 0 ? (existingPlan?.reason ?? null) : null,
```

*Fuente: backend/src/modulos/produccion/infraestructura/production-draft-builder.ts, líneas 84–88, 98–105, commit d0e29b0.*

```ts
  async emit(id: string, actor: ProductionActor): Promise<void> {
    await workflowTransaction(this.dataSource, async (manager) => {
// ...
      assertEmissionAllowed(consolidation.status);
      await this.productionTransactionSupport.lockDeliveryDate(manager, consolidation.deliveryDate);
      await this.productionDraftValidator.validateDraftIntegrity(manager, consolidation);
// ...
      consolidation.status = ProductionConsolidationStatus.ISSUED;
      consolidation.emittedById = actor.id;
      consolidation.emittedAt = new Date();
      await manager.getRepository(ProductionConsolidation).save(consolidation);
// ...
    });
  }
```

*Fuente: backend/src/modulos/produccion/infraestructura/emit-production.writer.ts, líneas 26–27, 35–37, 46–49, 64–65, commit d0e29b0.*

```ts
export function assertRecalculationAllowed(status: ProductionConsolidationStatus): void {
  if (status !== ProductionConsolidationStatus.DRAFT) {
    throw new ProductionError('conflict', 'Solo una consolidación en Borrador puede recalcularse');
  }
}
```

*Fuente: backend/src/modulos/produccion/dominio/production-lifecycle.rules.ts, líneas 96–100, commit d0e29b0.*

Se calcula plannedQuantity sumando productionRequiredQuantity, stockRequestedQuantity y el ajuste adicional, y se conservan sus valores separados mediante decimalForScale. En emit se valida el borrador y se cambia la consolidación a ISSUED dentro de workflowTransaction. Con assertRecalculationAllowed se impide recalcular una consolidación que dejó de estar en DRAFT.

**Fragmento 3.8. Entrega de Producción y aceptación por Almacén.**

```ts
  async receiveDelivery(id: string, dto: ReceiveProductionDeliveryCommand, actor: ProductionActor): Promise<void> {
    await workflowTransaction(this.dataSource, async (manager) => {
// ...
      if (!delivery) throw new ProductionError('missing', 'Entrega de Producción no encontrada');
      const { scale, received, observation } = calculateProductionReceipt(delivery, dto);
      const detail = delivery.consolidatedDetail;
      const stockRepository = manager.getRepository(Stock);
// ...
      const previousBalance = Number(stock.physicalQuantity);
      const newBalance = roundForScale(previousBalance + received, 6);
      stock.physicalQuantity = decimalForScale(newBalance, 6);
      await stockRepository.save(stock);
      await manager.getRepository(InventoryMovement).save(
        manager.getRepository(InventoryMovement).create({
          stockId: stock.id,
          type: InventoryMovementType.PRODUCTION_IN,
          quantity: decimalForScale(received, 6),
          previousBalance: decimalForScale(previousBalance, 6),
          newBalance: decimalForScale(newBalance, 6),
// ...
        }),
      );
      delivery.status = ProductionDeliveryStatus.ACCEPTED;
      delivery.receivedQuantity = decimalForScale(received, scale);
      delivery.receivedById = actor.id;
      delivery.receivedAt = new Date();
      delivery.warehouseObservation = observation;
      await manager.getRepository(ProductionDelivery).save(delivery);
// ...
    });
  }
```

*Fuente: backend/src/modulos/produccion/infraestructura/receive-production.writer.ts, líneas 25–26, 38–41, 56–66, 73–80, 106–107, commit d0e29b0.*

En receiveDelivery se valida la recepción mediante calculateProductionReceipt y se suma la cantidad recibida a la existencia física. En la misma workflowTransaction se guarda el movimiento PRODUCTION_IN y se marca ProductionDelivery como ACCEPTED, con cantidad, responsable y fecha de recepción.

### 3.4.4.2 Frontend

**Fragmento 3.9. Seguimiento de órdenes filtrado por área.**

```html
<td data-label="Estado">
<p-tag [severity]="severity(order.status)" [value]="statusLabel(order.status)" />
</td>
<td data-label="Avance">
<div class="progress-cell">
<label >
<span >Producido <strong>{{ percent(order.tracking.producedPercent) }}</strong>
</span >
<progress [value]="order.tracking.producedPercent || 0" max="100" aria-label="Cumplimiento producido" >
</progress >
</label>
<label >
<span >Recibido <strong>{{ percent(order.tracking.receivedPercent) }}</strong>
</span >
<progress class="received" [value]="order.tracking.receivedPercent || 0" max="100" aria-label="Cumplimiento recibido por Almacén" >
</progress >
</label>
</div>
</td>
<!-- ... -->
<p class="scope-note"> El cumplimiento es el promedio por presentación, limitado al 100 % de cada producto. Solo incluye productos de las áreas autorizadas; el estado corresponde a la orden completa. </p>
```

*Fuente: frontend/src/app/modulos/produccion/presentacion/paginas/planta/production-tracking.component.html, líneas 46–64, 88, commit d0e29b0.*

Se presenta el estado mediante statusLabel y se muestran por separado los porcentajes producido y recibido mediante percent. Se informa que el cumplimiento incluye los productos de las áreas autorizadas, mientras que el estado corresponde a la orden completa.

## Iteración 4

### 3.5.4.1 Backend

**Fragmento 3.10. Bloqueo de una preparación incompleta.**

```ts
  async confirm(id: string, dto: ConfirmPreparationDto, actor: AuthenticatedUser): Promise<OrderPreparation> {
      await workflowTransaction(this.dataSource, async (manager) => {
        const preparation = await this.lockPreparation(manager, id);
        if (![PreparationStatus.IN_PROGRESS, PreparationStatus.OBSERVED].includes(preparation.status)) {
          throw new ConflictException('La preparación debe tener detalles verificados antes de confirmarse');
        }
        const details = await manager.getRepository(OrderPreparationDetail).find({ where: { preparationId: id } });
        if (!details.length || details.some((detail) => !detail.verifiedAt)) {
          throw new UnprocessableEntityException('Todos los detalles deben estar verificados');
        }
        const unjustified = details.find((detail) => Number(detail.difference) !== 0 && !detail.observation?.trim());
        if (unjustified) throw new UnprocessableEntityException('Toda diferencia requiere una observación antes de confirmar');
        // Serialize stock decisions before evaluating priority and coverage.
        for (const stockId of [...new Set(details.map((detail) => detail.stockId))].sort()) {
          await manager.getRepository(Stock).createQueryBuilder('stock').setLock('pessimistic_write')
            .where('stock.id = :stockId', { stockId }).getOneOrFail();
        }
        const coverage = await coverageForOrders(manager, [preparation.orderId]);
        for (const detail of details) {
          const available = Number(coverage.get(detail.orderDetailId)?.cubierto ?? 0);
          if (Number(detail.preparedQuantity) !== Number(detail.requestedQuantity)) {
            throw new UnprocessableEntityException('El pedido debe prepararse completo; manténgalo En preparación hasta cubrir todos sus productos');
          }
          if (Number(detail.preparedQuantity) > available + 0.0005) {
            throw new UnprocessableEntityException(`El pedido todavía no dispone de cobertura por prioridad. Cantidad cubierta: ${available.toFixed(3)}`);
          }
        }
        const previous = preparation.status;
        preparation.status = PreparationStatus.PREPARED;
        preparation.confirmedById = actor.id;
        preparation.confirmedAt = new Date();
        await manager.getRepository(OrderPreparation).save(preparation);
        await this.saveHistory(manager, id, previous, PreparationStatus.PREPARED, PreparationEvent.CONFIRMATION, actor.id, dto.observation?.trim() || 'Preparación confirmada');
        await this.saveAudit(manager, actor.id, 'CONFIRMAR_PREPARACION', id, { orderId: preparation.orderId });
      });
```

*Fuente: backend/src/modulos/preparacion/preparation.02-create.ts, líneas 143–177, commit d0e29b0.*

En confirm se exige que todos los detalles estén verificados y que cada preparedQuantity coincida con requestedQuantity. Se bloquean las existencias y se consulta coverageForOrders para impedir una confirmación que exceda la cobertura por prioridad. Solo después de superar estas comprobaciones se guarda PREPARED junto con su historial y auditoría.

**Fragmento 3.11. Salida de la ruta: descuento de existencia y consumo de reserva.**

```ts
  async departure(id: string, dto: RouteTransitionDto, actor: AuthenticatedUser): Promise<DistributionRoute> {
      await workflowTransaction(this.dataSource, async (manager) => {
        const route = await this.lockRoute(manager, id);
// ...
        for (const delivery of deliveries) {
          if (delivery.preparation.status !== PreparationStatus.ASSIGNED) throw new ConflictException('Una preparación ya no está disponible para despacho');
          for (const detail of [...delivery.preparation.details].sort((a, b) => a.stockId.localeCompare(b.stockId))) {
            const stock = await manager.getRepository(Stock).createQueryBuilder('stock').setLock('pessimistic_write').where('stock.id = :id', { id: detail.stockId }).getOneOrFail();
            const prepared = Number(detail.preparedQuantity);
            if (prepared > Number(stock.physicalQuantity)) throw new ConflictException('La existencia física es insuficiente para registrar la salida');
            let reservationQuantity = 0;
            if (detail.reservationId) {
              const reservation = await manager.getRepository(InventoryReservation).createQueryBuilder('reservation').setLock('pessimistic_write').where('reservation.id = :id', { id: detail.reservationId }).getOne();
              if (!reservation || reservation.status !== InventoryReservationStatus.ACTIVE) throw new ConflictException('La reserva ya fue consumida o no está disponible');
              reservationQuantity = Number(reservation.quantity);
              reservation.status = InventoryReservationStatus.CONSUMED;
              await manager.getRepository(InventoryReservation).save(reservation);
            }
            const previous = Number(stock.physicalQuantity);
            const next = previous - prepared;
            const nextReserved = Number(stock.reservedQuantity) - reservationQuantity;
            if (nextReserved < -0.0005) throw new ConflictException('Los saldos reservados cambiaron durante el despacho');
            stock.physicalQuantity = next.toFixed(3);
            stock.reservedQuantity = Math.max(0, nextReserved).toFixed(3);
            await manager.getRepository(Stock).save(stock);
// ...
          }
// ...
        }
        route.status = DistributionRouteStatus.IN_DELIVERY;
        route.departedById = actor.id;
        route.departedAt = new Date();
        await manager.getRepository(DistributionRoute).save(route);
// ...
      });
```

*Fuente: backend/src/modulos/distribucion/distribution.04-departure.ts, líneas 21–23, 39–59, 74, 78–82, 85, commit 2ba7b6e.*

En departure se ejecuta workflowTransaction, se bloquean Stock e InventoryReservation y se comprueba que la reserva siga activa. Se marca la reserva como CONSUMED, se descuenta la cantidad preparada de la existencia física y se reduce la cantidad reservada. Finalmente se guarda DistributionRoute en IN_DELIVERY dentro de la misma transacción.

### 3.5.4.2 Frontend

**Fragmento 3.12. Colas Preparar y Despachar.**

```ts
  protected override loadPreparations(): void {
      this.loading.set(true);
      const preparationParams = this.filterParams(this.preparationPage()).set('stage', 'READY');
      if (this.auth.can('preparations.create')) {
        this.http.get<Paginated<PreparationWorkOrder>>('/api/preparations/work-queue', { params: this.filterParams(this.eligiblePage()) }).subscribe({ next: (response) => { this.workOrders.set(response.data); this.eligibleMeta.set(response.meta); }, error: (error) => this.fail(error) });
      }
      this.http.get<Paginated<OrderPreparation>>('/api/preparations', { params: preparationParams }).subscribe({ next: (response) => { this.preparations.set(response.data); this.preparationMeta.set(response.meta); this.loading.set(false); }, error: (error) => this.fail(error) });
    }
// ...
  protected override canSubmitPreparation(): boolean {
      const preparation = this.selectedPreparation();
      if (!preparation || this.preparationForm.invalid || !this.canEditPreparation(preparation.status)) return false;
      const details = this.preparationDetails.getRawValue();
      return details.length > 0 && details.every((detail) => detail.verified && detail.preparedQuantity === Number(preparation.details.find((item) => item.id === detail.id)?.requestedQuantity) && Number(preparation.details.find((item) => item.id === detail.id)?.pickableQuantityCurrent ?? 0) >= detail.preparedQuantity);
    }

  protected override prepareCurrent(): void {
      const preparation = this.selectedPreparation();
      if (!preparation || !this.canSubmitPreparation()) return this.preparationForm.markAllAsTouched();
      const details = this.preparationDetails.getRawValue();
      this.saving.set(true);
      const savePayload = { details: details.map((detail) => ({ preparationDetailId: detail.id, preparedQuantity: detail.preparedQuantity, verified: detail.verified, observation: detail.observation || undefined })) };
      this.http.post<OrderPreparation>(`/api/preparations/${preparation.id}/progress`, savePayload).subscribe({
        next: () => this.http.post<OrderPreparation>(`/api/preparations/${preparation.id}/confirm`, {}).subscribe({ next: (value) => { this.saving.set(false); this.preparationDialog.set(false); this.selectedPreparation.set(value); this.saved('Verificación terminada; pendiente de entregar a Distribución', preparation.order.code); this.loadPreparations(); }, error: (error) => this.failSave(error) }),
        error: (error) => this.failSave(error),
      });
    }
// ...
  protected override handoffPreparation(item: OrderPreparation): void {
      this.saving.set(true);
      this.http.post<OrderPreparation>(`/api/preparations/${item.id}/handoff`, {}).subscribe({
        next: () => { this.saving.set(false); this.saved('Pedido entregado a Distribución', item.order.code); this.loadPreparations(); },
        error: (error) => this.failSave(error),
      });
    }
```

*Fuente: frontend/src/app/modulos/distribucion/presentacion/paginas/gestion/distribution.01-preparationDetails.ts, líneas 174–181, 220–237, 251–257, commit 2ba7b6e.*

En loadPreparations se cargan la cola work-queue y las preparaciones de la etapa READY. Con canSubmitPreparation se exige que cada detalle esté verificado, completo y cubierto antes de que prepareCurrent guarde el avance y confirme la preparación. El traspaso se solicita mediante handoffPreparation y actualiza las colas al finalizar.

## Iteración 5

### 3.6.4.1 Backend

**Fragmento 3.13. Validación del enlace público de seguimiento.**

```ts
  async revoke(orderId: string, actor: AuthenticatedUser): Promise<{ revoked: true }> {
      const link = await this.links.findOne({ where: { orderId, status: TrackingLinkStatus.ACTIVE } });
      if (!link) throw new NotFoundException('No existe un enlace activo para el pedido');
      link.status = TrackingLinkStatus.REVOKED;
      link.revokedById = actor.id;
      link.revokedAt = new Date();
      await this.links.save(link);
// ...
    }
// ...
  async publicTracking(token: string, clientKey: string): Promise<TrackingSnapshot> {
      this.rateLimit(clientKey);
      const link = await this.links.findOne({ where: [{ tokenHash: this.hash(token), status: TrackingLinkStatus.ACTIVE }, { legacyTokenHash: this.hash(token), status: TrackingLinkStatus.ACTIVE }], relations: { order: { customer: true, address: { zone: true } } } });
      if (!link || !link.order || link.expiresAt <= new Date()) {
        if (link && link.expiresAt <= new Date()) {
          link.status = TrackingLinkStatus.EXPIRED;
          await this.links.save(link);
        }
        throw new NotFoundException('El enlace de seguimiento no está disponible');
      }
      return this.snapshot(link, link.order);
    }
```

*Fuente: backend/src/modulos/seguimiento-mensajeria/tracking.01-generate.ts, líneas 62–68, 71, 88–99, commit d0e29b0.*

```ts
  protected hash(token: string): string {
      return createHash('sha256').update(token).digest('hex');
    }
```

*Fuente: backend/src/modulos/seguimiento-mensajeria/tracking.02-captureOrder.ts, líneas 194–196, commit d0e29b0.*

En revoke se marca el enlace como REVOKED y se guarda la revocación. En publicTracking se busca un enlace ACTIVE mediante el hash del token y se devuelve el mismo mensaje de NotFoundException si no existe, no tiene pedido o está vencido. La función hash calcula el resumen SHA-256 utilizado en la consulta.

**Fragmento 3.14. Cola de notificaciones: idempotencia y reintentos.**

```ts
  async enqueue(order: Order, link: TrackingLink | null, event: NotificationEvent, version: number, variables: TemplateVariables, eventKey?: string): Promise<Notification | null> {
    if (!(await this.eventEnabled(event))) return null;
    if (!(await this.channelSendingEnabled())) return null;
    const template = (await this.ensureSystemTemplate(event, order.createdById)).template;
    return this.enqueueWithTemplate(order, link, template, event, version, variables, `${order.id}:${event}:${eventKey ?? version}`);
  }
// ...
  protected async enqueueWithTemplate(order: Order, link: TrackingLink | null, template: NotificationTemplate, event: NotificationEvent, version: number, variables: TemplateVariables, key: string): Promise<Notification | null> {
// ...
    const idempotencyKey = event === NotificationEvent.NEXT_DELIVERY ? `${order.id}:${event}:threshold` : key;
    const existing = await this.notifications.findOne({
      where: { idempotencyKey },
    });
    if (existing) return existing;
// ...
  }
```

*Fuente: backend/src/modulos/seguimiento-mensajeria/notification.02-testChannel.ts, líneas 82–87, 113, 116–120, 151, commit d0e29b0.*

```ts
  protected async finishFailure(item: Notification, status: number | null, response: Record<string, unknown>, error: string, recoverable: boolean, maxRetries: number, retryDelaySeconds = 60): Promise<void> {
    const attemptNumber = item.attempts.length + 1;
    const willRetry = recoverable && attemptNumber <= maxRetries;
// ...
    await this.notifications.update(item.id, {
      status: willRetry ? NotificationStatus.RETRY : NotificationStatus.FAILED,
      nextAttemptAt: new Date(Date.now() + retryDelaySeconds * 1000),
      processedAt: willRetry ? null : new Date(),
      lastError: error.slice(0, 500),
    });
  }
```

*Fuente: backend/src/modulos/seguimiento-mensajeria/notification.05-ensureSystemTemplate.ts, líneas 238–240, 250–256, commit d0e29b0.*

En enqueue se construye una clave con el pedido, el evento y eventKey o version; enqueueWithTemplate devuelve la notificación existente cuando encuentra esa clave. En finishFailure se permite el reintento únicamente si el fallo es recuperable y no se superó maxRetries, y se programa nextAttemptAt.

### 3.6.4.2 Frontend

**Fragmento 3.15. Página pública de seguimiento.**

```html
    <main class="tracking-page">
      <header><img src="/assets/icar-logo.jpg" alt="ICAR Sabor y Calidad" /><div><span>Seguimiento protegido</span><strong>ICAR Sistema Comercial</strong></div></header>
      <section class="tracking-card">
        @if (loading()) {
          <div class="state-message"><i class="pi pi-spin pi-spinner"></i><h1>Consultando tu pedido…</h1><p>Estamos recuperando la última actualización disponible.</p></div>
        } @else if (error()) {
          <div class="state-message error"><i class="pi pi-link"></i><h1>Seguimiento no disponible</h1><p>{{ error() }}</p><p-button label="Intentar nuevamente" icon="pi pi-refresh" [outlined]="true" (onClick)="load()" /></div>
        } @else if (tracking(); as item) {
          <div class="tracking-head"><div><span class="eyebrow">Pedido</span><h1>{{ item.protectedReference }}</h1></div><span class="status" [attr.data-status]="item.status"><i [class]="statusIcon(item.status)"></i>{{ statusLabel(item.status) }}</span></div>
          <div class="progress"><span [class.done]="step(item.status)>=1"></span><span [class.done]="step(item.status)>=2"></span><span [class.done]="step(item.status)>=3"></span><span [class.done]="step(item.status)>=4"></span></div>
          <div class="summary-grid">
            <article><i class="pi pi-list-check"></i><div><small>Tu turno de entrega</small><strong>{{ item.deliveryTurn === 1 ? 'Tu pedido es la próxima entrega' : item.deliveryTurn ? 'Tu pedido es la entrega número '+item.deliveryTurn : '—' }}</strong>@if (item.deliveryTurn && item.deliveryTurn>1) { <small>Tienes {{ item.pendingPriorStops }} pedido(s) antes del tuyo</small> }</div></article>
            <article><i class="pi pi-clock"></i><div><small>Rango aproximado</small><strong>{{ estimate(item) }}</strong></div></article>
            <article><i class="pi pi-refresh"></i><div><small>Última actualización</small><strong>{{ formatDate(item.lastUpdatedAt) }}</strong></div></article>
          </div>
          <section class="timeline"><h2>Historial</h2>@for (event of item.history; track $index) { <div><span></span><article><strong>{{ statusLabel(event.status) }}</strong><small>{{ formatDate(event.occurredAt) }}</small></article></div> } @empty { <p>El seguimiento se actualizará cuando avance la operación.</p> }</section>
          @if (item.status!=='CANCELADO') {
            <section class="request-form"><h2>Solicitar modificación o cambio de productos</h2><p>Describe qué necesitas revisar. Nuestro equipo atenderá la solicitud y te indicará cómo continuar.</p><label for="request-message">Detalle de tu solicitud</label><textarea id="request-message" rows="4" maxlength="1000" [ngModel]="requestMessage()" (ngModelChange)="requestMessage.set($event)"></textarea><p-button label="Enviar solicitud" icon="pi pi-comments" [loading]="requestSaving()" [disabled]="requestMessage().trim().length<5" (onClick)="sendRequest()" />@if (requestResult()) { <p role="status">{{ requestResult() }}</p> }</section>
          }
          @for (request of item.changeRequests; track request.id) { <section class="request-form"><strong>Solicitud {{ request.status==='PENDIENTE' ? 'pendiente de atención' : 'resuelta' }}</strong><p>{{ request.message }}</p>@if (request.response) { <p>Respuesta: {{ request.response }}</p> }</section> }
          <aside><i class="pi pi-info-circle"></i><p>La hora mostrada es referencial y se calcula con la secuencia de reparto. Esta página no muestra precios, saldos, otros domicilios ni la ubicación exacta del vehículo.</p></aside>
        }
      </section>
      <footer>ICAR · Sabor &amp; Calidad</footer>
    </main>
```

*Fuente: frontend/src/app/modulos/seguimiento-mensajeria/presentacion/paginas/seguimiento-publico/public-tracking.component.ts, líneas 14–38, commit 6e3ca61.*

Se muestran la referencia del pedido, su estado mediante statusLabel, las paradas pendientes y el rango calculado por estimate. Se presenta el historial y la última actualización con formatDate, junto con las solicitudes de cambio del pedido. La plantilla no incorpora campos de precios ni saldos y advierte el alcance de la información pública.

## Iteración 6

### 3.7.4.1 Backend

**Fragmento 3.16. Venta automática desde la entrega, en una operación atómica.**

```ts
  async registerVisit(deliveryId: string, dto: RegisterVisitResultDto, actor: AuthenticatedUser): Promise<DistributionRoute & { generatedSale?: Pick<Sale, 'id' | 'code' | 'dueDate' | 'total'> }> {
      const transactionResult = await workflowTransaction(this.dataSource, async (manager) => {
// ...
        let saleId: string | null = null;
        if ([VisitResultType.DELIVERED, VisitResultType.PARTIAL].includes(dto.result)) {
          saleId = await this.saleService.createInTransaction(manager, result.id, actor);
// ...
        }
// ...
      });
```

*Fuente: backend/src/modulos/distribucion/distribution.06-registerVisit.ts, líneas 30–31, 83–85, 97, 101, commit 2ba7b6e.*

```ts
    const sequence = await manager.query<{ value: string }[]>(`SELECT nextval('ventas_numero_seq')::text AS value`);
    const lineValues = delivered.map((detail) => {
      const orderDetail = detail.preparationDetail.orderDetail;
      const subtotalCents = lineSubtotalCents(detail.deliveredQuantity, orderDetail.unitPrice, 0);
      return { detail, orderDetail, subtotalCents };
    });
// ...
    const sale = await saleRepository.save(saleRepository.create({
      orderId: visit.delivery.orderId,
      customerId: visit.delivery.order.customerId,
      visitResultId: visit.id,
      number: `VTA-${issuedDate.slice(0, 4)}-${sequence[0].value.padStart(6, '0')}`,
// ...
    }));
// ...
    for (const line of lineValues) {
      await detailRepository.save(detailRepository.create({
        saleCode: sale.code,
        orderDetailId: line.orderDetail.id,
        deliveredQuantity: line.detail.deliveredQuantity,
        unitPrice: line.orderDetail.unitPrice,
// ...
      }));
    }
```

*Fuente: backend/src/modulos/ventas-cobranzas/sale.service.ts, líneas 138–143, 148–152, 164, 166–171, 177–178, commit 3d92b97.*

En registerVisit se invoca createInTransaction para los resultados DELIVERED y PARTIAL dentro de workflowTransaction, utilizando el mismo manager. Se obtiene la secuencia de ventas y se calculan los subtotales con lineSubtotalCents a partir de deliveredQuantity y del unitPrice conservado en el detalle del pedido. Se guardan la cabecera de la venta y sus detalles con esas cantidades y precios.

**Fragmento 3.17. Confirmación del cobro y publicación del evento después del commit.**

```ts
  async confirm(id: string, actor: AuthenticatedUser): Promise<Payment> {
    let outboxId: string | null = null;
    await this.dataSource.transaction(async (manager) => {
// ...
      const applications = await manager.getRepository(PaymentApplication).find({ where: { paymentCode: payment.code }, order: { saleCode: 'ASC' } });
      if (!applications.length) throw new UnprocessableEntityException('El cobro no contiene aplicaciones');
      const applicationTotal = applications.reduce((sum, item) => sum + moneyToCents(item.appliedAmount), 0);
      if (applicationTotal !== moneyToCents(payment.amount)) throw new UnprocessableEntityException('Las aplicaciones no coinciden con el importe del cobro');
// ...
      for (const application of applications) {
        const sale = await manager.getRepository(Sale).createQueryBuilder('sale').setLock('pessimistic_write').where('sale.code = :code', { code: application.saleCode }).getOne();
        if (!sale || sale.customerId !== payment.customerId) throw new UnprocessableEntityException('La aplicación contiene una venta inválida para el cliente');
        if (![SaleStatus.ISSUED, SaleStatus.PARTIALLY_PAID].includes(sale.status)) throw new UnprocessableEntityException(`La venta ${sale.code} no admite esta confirmación`);
        const resulting = moneyToCents(sale.balance) - moneyToCents(application.appliedAmount);
        if (resulting < 0) throw new UnprocessableEntityException(`La aplicación supera el saldo de ${sale.code}`);
        sale.balance = centsToMoney(resulting);
        sale.status = resulting === 0 ? SaleStatus.PAID : SaleStatus.PARTIALLY_PAID;
        await manager.getRepository(Sale).save(sale);
// ...
      }
      payment.status = PaymentStatus.CONFIRMED;
// ...
      const confirmedPayment = await manager.getRepository(Payment).save(payment);
// ...
      const outboxRepository = manager.getRepository(CommercialOutbox);
      const event = await outboxRepository.save(outboxRepository.create({
        idempotencyKey: `payment.received:${payment.id}:${confirmedPayment.version}`,
        eventType: 'payment.received',
// ...
      }));
      outboxId = event.id;
    });
    await this.audit.record({ userId: actor.id, module: 'commercial', action: 'CONFIRMAR_PAGO', entity: 'pagos', entityId: id, result: 'EXITOSO' });
    if (outboxId) await this.outbox.processById(outboxId).catch(() => undefined);
```

*Fuente: backend/src/modulos/ventas-cobranzas/payment.service.ts, líneas 198–200, 204–207, 209–217, 219–220, 223, 225–228, 235–239, commit 6e3ca61.*

En confirm se comprueba que las aplicaciones sumen el importe del cobro y que ninguna supere el saldo de su venta. Se actualizan las ventas, se confirma Payment y se guarda CommercialOutbox con el evento payment.received dentro de dataSource.transaction. Una vez resuelta la transacción se solicita outbox.processById, después del registro de auditoría.

### 3.7.4.2 Frontend

**Fragmento 3.18. Registro y aplicación de un cobro.**

```ts
  protected readonly selectedNotesTotal=computed(()=>{const selected=new Set(this.selectedSaleIds());return this.selectedCollection()?.sales.filter(sale=>selected.has(sale.id)).reduce((sum,sale)=>sum+Number(sale.balance),0)??0});
  protected readonly collectionAmount=computed(()=>this.collectionMode()==='MAS_ANTIGUA_PRIMERO'?Number(this.paymentAmount()||0):this.selectedNotesTotal());
  protected readonly automaticAllocations=computed<CollectionAllocation[]>(()=>{let remaining=this.collectionMode()==='MAS_ANTIGUA_PRIMERO'?this.collectionAmount():0;const allocations:CollectionAllocation[]=[];for(const sale of this.selectedCollection()?.sales||[]){const amount=Math.min(remaining,Number(sale.balance));allocations.push({sale,amount});remaining=Math.max(0,remaining-amount)}return allocations});
// ...
  protected readonly canSavePayment=computed(()=>{const method=this.methods().find(item=>item.id===this.paymentMethodId());return Boolean(this.selectedCollection()&&this.paymentMethodId()&&this.collectionAmount()>0&&this.collectionAmount()<=Number(this.selectedCollection()!.totalDue)&&(!method?.requiresReference||this.paymentReference().trim()))});
// ...
  protected openCollection(collection:CollectionCustomer):void{this.selectedCollection.set(collection);this.collectionMode.set('MAS_ANTIGUA_PRIMERO');this.selectedSaleIds.set([]);this.paymentMethodId.set(this.methods()[0]?.id||null);this.paymentDate.set(this.today());this.paymentAmount.set(null);this.paymentReference.set('');this.paymentObservation.set('');this.paymentDialog.set(true);}
  protected setCollectionMode(mode:CollectionMode):void{this.collectionMode.set(mode);this.paymentAmount.set(null);this.selectedSaleIds.set([]);}
  protected toggleSaleSelection(saleId:string,checked:boolean):void{this.selectedSaleIds.update(items=>checked?[...new Set([...items,saleId])]:items.filter(id=>id!==saleId));}
  protected isSaleSelected(saleId:string):boolean{return this.selectedSaleIds().includes(saleId)}
  protected selectAllCollectionSales():void{const sales=this.selectedCollection()?.sales||[];this.selectedSaleIds.set(this.selectedSaleIds().length===sales.length?[]:sales.map(sale=>sale.id));}
  protected allocationFor(saleId:string):number{return this.automaticAllocations().find(item=>item.sale.id===saleId)?.amount||0}
  protected isOverdue(sale:Sale):boolean{return sale.dueDate<this.today()}
  protected createPayment():void{const collection=this.selectedCollection(),paymentMethodId=this.paymentMethodId(),amount=this.collectionAmount();if(!collection||!paymentMethodId||!amount)return;const applications=this.collectionMode()==='NOTAS_SELECCIONADAS'?collection.sales.filter(sale=>this.selectedSaleIds().includes(sale.id)).map(sale=>({saleId:sale.id,amount:Number(sale.balance)})):undefined;this.saving.set(true);this.http.post<Payment>('/api/payments',{customerId:collection.customer.id,paymentMethodId,paymentDate:this.paymentDate(),amount,applicationMode:this.collectionMode(),reference:this.paymentReference().trim()||undefined,observation:this.paymentObservation().trim()||undefined,applications}).subscribe({next:r=>{this.saving.set(false);this.paymentDialog.set(false);this.selectedCollection.set(null);this.ok(`Cobro ${r.code} registrado y pendiente de confirmación`);this.loadCollections();this.loadPayments()},error:e=>this.fail(e)});}
  protected confirmPayment(payment:Payment):void{if(!globalThis.confirm(`¿Confirmar el cobro ${payment.code} por Bs ${payment.amount}? Esta acción actualizará los saldos.`))return;this.http.post(`/api/payments/${payment.id}/confirm`,{}).subscribe({next:()=>{this.ok('Cobro confirmado y aplicado');this.loadCollections();this.loadPayments();this.loadSales()},error:e=>this.fail(e)});}
```

*Fuente: frontend/src/app/modulos/ventas-cobranzas/presentacion/paginas/gestion/commercial.component.ts, líneas 123–125, 127, 149–157, commit 3d92b97.*

Se calcula collectionAmount a partir del importe ingresado o de selectedNotesTotal y se muestra la distribución mediante automaticAllocations. Con canSavePayment se exige un importe positivo que no supere la deuda, un medio de pago y la referencia cuando corresponde. En createPayment se envían las aplicaciones de notas seleccionadas, mientras que el modo automático delega su aplicación al backend.
