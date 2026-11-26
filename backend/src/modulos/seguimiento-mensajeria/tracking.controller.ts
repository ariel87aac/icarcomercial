import { Body, Controller, Delete, Get, Headers, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { CurrentUser } from '../../compartido/decoradores/current-user.decorator';
import { RequirePermissions } from '../../compartido/decoradores/permissions.decorator';
import { Public } from '../../compartido/decoradores/public.decorator';
import { AuthenticatedUser } from '../../compartido/interfaces/authenticated-user.interface';
import { PaginationQueryDto } from '../../compartido/dto/pagination-query.dto';
import { RequestOrderChangeDto, ResolveOrderChangeDto, SaveNotificationEventSettingDto, CreateTrackingLinkDto, NotificationQueryDto, SaveChannelSettingDto, SaveEstimationSettingDto, SaveNotificationTemplateDto, TestNotificationChannelDto, TrackingEventDto, UpdateChannelStatusDto, WebhookDto } from './dto/tracking.dto';
import { NotificationService } from './notification.service';
import { TrackingService } from './tracking.service';
import { OrderChangeRequestsService } from './order-change-requests.service';
import { ChangeRequestQueryDto } from './dto/change-request-query.dto';

@Controller()
export class TrackingController {
  constructor(
    private readonly tracking: TrackingService,
    private readonly notifications: NotificationService,
    private readonly changeRequests: OrderChangeRequestsService,
  ) {}

  @Post('orders/:id/tracking-link')
  @RequirePermissions('tracking.links.manage')
  generate(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateTrackingLinkDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.tracking.generate(id, dto.expiresAt, actor);
  }

  @Delete('orders/:id/tracking-link')
  @RequirePermissions('tracking.links.manage')
  revoke(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.tracking.revoke(id, actor);
  }

  @Get('orders/:id/tracking-link')
  getLink(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.tracking.internal(id, actor);
  }

  @Get('public/tracking/:token')
  @Public()
  publicTracking(@Param('token') token: string, @Req() request: Request) {
    return this.tracking.publicTracking(token, request.ip || request.socket.remoteAddress || 'unknown');
  }

  @Post('public/tracking/:token/change-requests')
  @Public()
  requestChange(@Param('token') token: string, @Body() dto: RequestOrderChangeDto, @Req() req: Request) {
    return this.tracking.requestChange(token, dto.message, req.ip || req.socket.remoteAddress || 'unknown');
  }

  @Get('order-change-requests')
  @RequirePermissions('tracking.links.read')
  requests() { return this.changeRequests.legacyList(); }

  @Get('order-change-requests/page')
  @RequirePermissions('tracking.links.read')
  requestsPage(@Query() query: ChangeRequestQueryDto) { return this.changeRequests.list(query); }

  @Get('order-change-requests/:id')
  @RequirePermissions('tracking.links.read')
  requestDetail(@Param('id', ParseUUIDPipe) id: string) { return this.changeRequests.findOne(id); }

  @Post('order-change-requests/:id/resolve')
  @RequirePermissions('tracking.links.manage')
  resolveRequest(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ResolveOrderChangeDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.changeRequests.resolve(id, dto.response, actor);
  }

  @Post('tracking-events')
  @RequirePermissions('tracking.links.manage')
  async capture(@Body() dto: TrackingEventDto) {
    await this.tracking.safeCaptureOrder(dto.orderId, dto.sourceEvent);
    await this.tracking.flushPendingUpdates();
    return { accepted: true };
  }

  @Get('tracking-settings')
  @RequirePermissions('tracking.settings.read')
  settings() { return this.notifications.listSettings(); }

  @Post('tracking-settings')
  @RequirePermissions('tracking.settings.manage')
  saveSettings(@Body() dto: SaveEstimationSettingDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.saveSetting(dto, actor);
  }

  @Get('notification-event-settings')
  @RequirePermissions('notifications.templates.read')
  eventSettings() { return this.notifications.listEventSettings(); }

  @Post('notification-event-settings')
  @RequirePermissions('notifications.templates.manage')
  saveEventSetting(@Body() dto: SaveNotificationEventSettingDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.saveEventSetting(dto.event, dto.enabled, actor);
  }

  @Get('notification-templates')
  @RequirePermissions('notifications.templates.read')
  templates() { return this.notifications.listTemplates(); }

  @Post('notification-templates')
  @RequirePermissions('notifications.templates.manage')
  saveTemplate(@Body() dto: SaveNotificationTemplateDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.saveTemplate(dto, actor);
  }

  @Post('notification-templates/defaults')
  @RequirePermissions('notifications.templates.manage')
  defaultTemplates(@CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.ensureDefaultTemplates(actor);
  }

  @Get('notification-channel')
  @RequirePermissions('notifications.channel.read')
  channel() { return this.notifications.getChannel(); }

  @Post('notification-channel')
  @RequirePermissions('notifications.channel.manage')
  saveChannel(@Body() dto: SaveChannelSettingDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.saveChannel(dto, actor);
  }

  @Patch('notification-channel/status')
  @RequirePermissions('notifications.channel.manage')
  updateChannelStatus(@Body() dto: UpdateChannelStatusDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.setChannelActive(dto.active, actor);
  }

  @Post('notification-channel/test')
  @RequirePermissions('notifications.channel.manage')
  testChannel(@Body() dto: TestNotificationChannelDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.testChannel(dto, actor);
  }

  @Get('notification-channel/test-logs')
  @RequirePermissions('notifications.channel.read')
  channelTestLogs(@Query() query: PaginationQueryDto) {
    return this.notifications.listChannelTestLogs(query);
  }

  @Get('notifications')
  @RequirePermissions('notifications.read')
  notificationHistory(@Query() query: NotificationQueryDto) { return this.notifications.findAll(query); }

  @Get('notifications/summary')
  @RequirePermissions('notifications.read')
  notificationSummary() { return this.notifications.summary(); }

  @Get('notifications/:id')
  @RequirePermissions('notifications.read')
  notification(@Param('id', ParseUUIDPipe) id: string) { return this.notifications.findOne(id); }

  @Post('notifications/:id/resend')
  @RequirePermissions('notifications.resend')
  resend(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.notifications.resend(id, actor);
  }

  @Post('webhooks/whatsapp')
  @Public()
  webhook(@Body() dto: WebhookDto, @Headers('authorization') authorization: string | undefined) {
    return this.notifications.webhook(dto, authorization);
  }
}
