import { Controller, Get, Post, Body, Query, UseGuards, Request, Param, Delete, Put, Res } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from '../user/user.service';

@Controller('calendar')
@UseGuards(JwtAuthGuard)
export class CalendarController {
  constructor(
    private readonly calendarService: CalendarService,
    private readonly userService: UserService
  ) {}

  @Get('auth-url')
  async getAuthUrl(): Promise<{ authUrl: string }> {
    const authUrl = await this.calendarService.getAuthUrl();
    return { authUrl };
  }

  @Get('status')
  async getConnectionStatus(@Request() req): Promise<{ connected: boolean }> {
    const user = await this.userService.findOne(req.user.id);
    return { connected: !!user?.calendar_tokens };
  }

  @Post('auth')
  async authenticate(@Body() body: { code: string }, @Request() req): Promise<{ success: boolean; tokens: any }> {
    const tokens = await this.calendarService.getAccessToken(body.code);
    
    // Store tokens in user's database record
    await this.userService.update(req.user.id, { calendar_tokens: tokens });
    
    return { success: true, tokens };
  }

  @Get('auth/callback')
  async handleCallback(@Query('code') code: string, @Query('error') error: string, @Res() res): Promise<void> {
    if (error) {
      return res.redirect(`${process.env.FRONTEND_URL}/dashboard/calendar?error=${encodeURIComponent('خطا در احراز هویت Google Calendar')}`);
    }

    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL}/dashboard/calendar?error=${encodeURIComponent('کد احراز هویت دریافت نشد')}`);
    }

    // Redirect to frontend with the code
    return res.redirect(`${process.env.FRONTEND_URL}/calendar/callback?code=${code}`);
  }

  @Get('calendars')
  async getCalendars(@Request() req): Promise<any[]> {
    // Get user's stored tokens and set them
    const user = await this.userService.findOne(req.user.id);
    if (!user?.calendar_tokens) {
      throw new Error('Google Calendar not connected. Please authenticate first.');
    }
    
    await this.calendarService.setCredentials(user.calendar_tokens);
    return this.calendarService.getCalendarList();
  }

  @Get('events')
  async getEvents(
    @Request() req,
    @Query('calendarId') calendarId: string = 'primary',
    @Query('timeMin') timeMin?: string,
    @Query('timeMax') timeMax?: string
  ): Promise<any[]> {
    // Get user's stored tokens and set them
    const user = await this.userService.findOne(req.user.id);
    if (!user?.calendar_tokens) {
      throw new Error('Google Calendar not connected. Please authenticate first.');
    }
    
    await this.calendarService.setCredentials(user.calendar_tokens);
    return this.calendarService.getEvents(calendarId, timeMin, timeMax);
  }

  @Post('events')
  async createEvent(
    @Body() body: { calendarId?: string; event: any },
    @Request() req
  ): Promise<any> {
    const user = await this.userService.findOne(req.user.id);
    if (!user?.calendar_tokens) {
      throw new Error('Google Calendar not connected. Please authenticate first.');
    }
    
    await this.calendarService.setCredentials(user.calendar_tokens);
    return this.calendarService.createEvent(body.calendarId || 'primary', body.event);
  }

  @Put('events/:eventId')
  async updateEvent(
    @Param('eventId') eventId: string,
    @Body() body: { calendarId?: string; event: any },
    @Request() req
  ): Promise<any> {
    const user = await this.userService.findOne(req.user.id);
    if (!user?.calendar_tokens) {
      throw new Error('Google Calendar not connected. Please authenticate first.');
    }
    
    await this.calendarService.setCredentials(user.calendar_tokens);
    return this.calendarService.updateEvent(body.calendarId || 'primary', eventId, body.event);
  }

  @Delete('events/:eventId')
  async deleteEvent(
    @Param('eventId') eventId: string,
    @Query('calendarId') calendarId: string = 'primary',
    @Request() req
  ): Promise<{ success: boolean }> {
    const user = await this.userService.findOne(req.user.id);
    if (!user?.calendar_tokens) {
      throw new Error('Google Calendar not connected. Please authenticate first.');
    }
    
    await this.calendarService.setCredentials(user.calendar_tokens);
    await this.calendarService.deleteEvent(calendarId, eventId);
    return { success: true };
  }

  @Post('sync-family-events')
  async syncFamilyEvents(@Body() body: { events: any[] }, @Request() req): Promise<{ success: boolean }> {
    const user = await this.userService.findOne(req.user.id);
    if (!user?.calendar_tokens) {
      throw new Error('Google Calendar not connected. Please authenticate first.');
    }
    
    await this.calendarService.setCredentials(user.calendar_tokens);
    await this.calendarService.syncFamilyEvents(body.events);
    return { success: true };
  }
}
