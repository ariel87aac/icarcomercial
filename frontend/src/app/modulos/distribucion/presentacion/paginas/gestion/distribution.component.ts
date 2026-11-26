import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { PaginatorModule } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { DistributionVehicleDispatches } from './distribution.00-vehicleDispatches';
import { DeliveryReceiptDialogComponent } from './delivery-receipt-dialog.component';
import { RouteReportButtonComponent } from './route-report-button.component';

@Component({
  selector: 'app-distribution',
  standalone: true,
  imports: [
    DeliveryReceiptDialogComponent,
    RouteReportButtonComponent,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    CheckboxModule,
    DialogModule,
    InputNumberModule,
    InputTextModule,
    MultiSelectModule,
    PaginatorModule,
    SelectModule,
    TableModule,
    TagModule,
    TextareaModule,
  ],
  templateUrl: './distribution.component.html',
  styleUrl: './distribution.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DistributionComponent extends DistributionVehicleDispatches {}
