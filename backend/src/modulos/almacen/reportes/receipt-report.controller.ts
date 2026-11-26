import { Controller, Get, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser } from '../../../compartido/decoradores/current-user.decorator';
import { RequirePermissions } from '../../../compartido/decoradores/permissions.decorator';
import { AuthenticatedUser } from '../../../compartido/interfaces/authenticated-user.interface';
import { ReceiptReportQueryDto } from './receipt-report.dto';
import { ReceiptReportService } from './receipt-report.service';

@Controller(['inventory/receipts', 'inventario/recepciones'])
export class ReceiptReportController {
  constructor(private readonly reports: ReceiptReportService) {}

  @Get(['production/export', 'produccion/export'])
  @RequirePermissions('production.receipts.read')
  async production(@Query() query: ReceiptReportQueryDto, @CurrentUser() actor: AuthenticatedUser, @Res() response: Response) {
    this.send(response, await this.reports.export('production', query, actor));
  }

  @Get(['route-returns/export', 'retornos/export'])
  @RequirePermissions('inventory.returns.read')
  async returns(@Query() query: ReceiptReportQueryDto, @CurrentUser() actor: AuthenticatedUser, @Res() response: Response) {
    this.send(response, await this.reports.export('returns', query, actor));
  }

  private send(response: Response, file: { mime: string; filename: string; content: Buffer }): void {
    response.setHeader('Content-Type', file.mime);
    response.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    response.setHeader('Cache-Control', 'no-store');
    response.send(file.content);
  }
}
