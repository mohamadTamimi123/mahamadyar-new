import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CalendarService {
  private oauth2Client: any;
  private calendar: any;

  constructor(private configService: ConfigService) {
    this.oauth2Client = new google.auth.OAuth2(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
      this.configService.get<string>('GOOGLE_CLIENT_SECRET'),
      this.configService.get<string>('GOOGLE_CALENDAR_REDIRECT_URI')
    );

    this.calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
  }

  async getAuthUrl(): Promise<string> {
    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  async getAccessToken(code: string): Promise<any> {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);
    return tokens;
  }

  async setCredentials(tokens: any): Promise<void> {
    this.oauth2Client.setCredentials(tokens);
    
    // Set up automatic token refresh
    this.oauth2Client.on('tokens', (newTokens: any) => {
      if (newTokens.refresh_token) {
        // Store the new refresh token
        console.log('New refresh token received');
      }
    });
  }

  async getCalendarList(): Promise<any[]> {
    try {
      const response = await this.calendar.calendarList.list();
      return response.data.items || [];
    } catch (error) {
      console.error('Error fetching calendar list:', error);
      throw new Error('Failed to fetch calendar list');
    }
  }

  async getEvents(calendarId: string = 'primary', timeMin?: string, timeMax?: string): Promise<any[]> {
    try {
      const response = await this.calendar.events.list({
        calendarId,
        timeMin: timeMin || new Date().toISOString(),
        timeMax: timeMax || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        singleEvents: true,
        orderBy: 'startTime',
      });
      return response.data.items || [];
    } catch (error) {
      console.error('Error fetching events:', error);
      throw new Error('Failed to fetch events');
    }
  }

  async createEvent(calendarId: string = 'primary', event: any): Promise<any> {
    try {
      const response = await this.calendar.events.insert({
        calendarId,
        resource: event,
      });
      return response.data;
    } catch (error) {
      console.error('Error creating event:', error);
      throw new Error('Failed to create event');
    }
  }

  async updateEvent(calendarId: string = 'primary', eventId: string, event: any): Promise<any> {
    try {
      const response = await this.calendar.events.update({
        calendarId,
        eventId,
        resource: event,
      });
      return response.data;
    } catch (error) {
      console.error('Error updating event:', error);
      throw new Error('Failed to update event');
    }
  }

  async deleteEvent(calendarId: string = 'primary', eventId: string): Promise<void> {
    try {
      await this.calendar.events.delete({
        calendarId,
        eventId,
      });
    } catch (error) {
      console.error('Error deleting event:', error);
      throw new Error('Failed to delete event');
    }
  }

  async syncFamilyEvents(events: any[]): Promise<void> {
    try {
      for (const event of events) {
        const googleEvent = {
          summary: event.title,
          description: event.description || '',
          start: {
            dateTime: event.date,
            timeZone: 'Asia/Tehran',
          },
          end: {
            dateTime: new Date(new Date(event.date).getTime() + 60 * 60 * 1000).toISOString(), // 1 hour duration
            timeZone: 'Asia/Tehran',
          },
          colorId: this.getEventColorId(event.type),
        };

        await this.createEvent('primary', googleEvent);
      }
    } catch (error) {
      console.error('Error syncing family events:', error);
      throw new Error('Failed to sync family events');
    }
  }

  private getEventColorId(type: string): string {
    switch (type) {
      case 'birthday':
        return '5'; // Yellow
      case 'death_anniversary':
        return '8'; // Gray
      case 'wedding':
        return '11'; // Pink
      case 'funeral':
        return '8'; // Gray
      case 'quran':
        return '10'; // Green
      case 'meeting':
        return '9'; // Blue
      default:
        return '1'; // Default
    }
  }
}
