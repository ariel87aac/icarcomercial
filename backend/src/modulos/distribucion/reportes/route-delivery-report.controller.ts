import { Controller, Get, Param, ParseUUIDPipe, Res } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser } from '../../../compartido/decoradores/current-user.decorator';
import { RequirePermissions } from '../../../compartido/decoradores/permissions.decorator';
import { AuthenticatedUser } from '../../../compartido/interfaces/authenticated-user.interface';
import { RouteDeliveryReportService } from './route-delivery-report.service';

@Controller('distribution-routes')
export class RouteDeliveryReportController {
  constructor(private readonly reports: RouteDeliveryReportService) {}

  @Get(':id/report')
  @RequirePermissions('distribution.routes.read')
  export(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthenticatedUser, @Res() response: Response) {
    return this.send(id, actor, response);
  }

  @Get('assigned/:id/report')
  @RequirePermissions('distribution.routes.assigned.read')
  exportAssigned(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthenticatedUser, @Res() response: Response) {
    return this.send(id, actor, response);
  }

  private async send(id: string, actor: AuthenticatedUser, response: Response) {
    const file = await this.reports.export(id, actor);
    response.setHeader('Content-Type', file.mime);
    response.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    response.setHeader('Cache-Control', 'no-store');
    response.send(file.content);
  }
}
