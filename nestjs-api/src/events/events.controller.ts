import { Controller, Get, Post, Body, Query, UseGuards, Request, Put, Param, ParseIntPipe, ForbiddenException, Delete } from '@nestjs/common';
import { EventsService } from './events.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  async list(@Query('group_id') group_id?: number) {
    return this.events.list(group_id ? +group_id : undefined);
  }

  @Get('today')
  async getTodayEvents() {
    return this.events.getTodayEvents();
  }

  @Get('pending-approvals')
  @UseGuards(JwtAuthGuard)
  async getPendingApprovals(@Request() req) {
    const user = req.user;
    if (!(user.role === 'admin' || user.role === 'branch_manager')) {
      throw new ForbiddenException('Only admins and branch managers can view pending approvals');
    }
    return this.events.getPendingApprovals();
  }

  @Post('generate-birthday-death')
  @UseGuards(JwtAuthGuard)
  async generateBirthdayAndDeathEvents(@Request() req) {
    // Allow all authenticated users to generate family events
    const userId = req.user.id;
    await this.events.generateBirthdayAndDeathEvents(userId);
    return { message: 'Birthday and death events generated successfully' };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body()
    body: { group_id?: number; type: string; title: string; date: string; location?: string; description?: string },
    @Request() req
  ) {
    const user = req.user;
    
    // Check if user can create events directly
    const canCreateDirectly = user.role === 'admin' || user.role === 'branch_manager';
    
    const payload: any = {
      group_id: body.group_id ?? null,
      type: body.type,
      title: body.title,
      date: new Date(body.date),
      requires_approval: !canCreateDirectly,
      is_approved: canCreateDirectly,
      requested_by_user_id: user.id,
    };
    
    if (body.location) payload.location = body.location;
    if (body.description) payload.description = body.description;
    
    return this.events.create(payload);
  }

  @Put(':id/approve')
  @UseGuards(JwtAuthGuard)
  async approveEvent(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { approved: boolean; notes?: string },
    @Request() req
  ) {
    const user = req.user;
    if (!(user.role === 'admin' || user.role === 'branch_manager')) {
      throw new ForbiddenException('Only admins and branch managers can approve events');
    }
    
    return this.events.approveEvent(id, user.id, body.approved, body.notes);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteEvent(
    @Param('id', ParseIntPipe) id: number,
    @Request() req
  ) {
    const user = req.user;
    if (!(user.role === 'admin' || user.role === 'branch_manager')) {
      throw new ForbiddenException('Only admins and branch managers can delete events');
    }
    
    return this.events.deleteEvent(id);
  }
}


