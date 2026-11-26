import { Controller, Get, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser } from '../../../compartido/decoradores/current-user.decorator';
import { RequirePermissions } from '../../../compartido/decoradores/permissions.decorator';
import { AuthenticatedUser } from '../../../compartido/interfaces/authenticated-user.interface';
import { StockQueryDto } from '../dto/inventory.dto';
import { StockReportService } from './stock-report.service';

@Controller(['inventory/stocks', 'inventario/existencias'])
export class StockReportController {
  constructor(private readonly reports: StockReportService) {}

  @Get('export')
  @RequirePermissions('inventory.read')
  async export(@Query() query: StockQueryDto, @CurrentUser() actor: AuthenticatedUser, @Res() response: Response) {
    const file = await this.reports.export(query, actor);
    response.setHeader('Content-Type', file.mime);
    response.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    response.setHeader('Cache-Control', 'no-store');
    response.send(file.content);
  }
}
