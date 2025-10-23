import { EventsService } from './events.service';
export declare class EventsController {
    private readonly events;
    constructor(events: EventsService);
    list(group_id?: number): Promise<import("./event.entity").Event[]>;
    getTodayEvents(): Promise<import("./event.entity").Event[]>;
    getPendingApprovals(req: any): Promise<import("./event.entity").Event[]>;
    generateBirthdayAndDeathEvents(req: any): Promise<{
        message: string;
    }>;
    create(body: {
        group_id?: number;
        type: string;
        title: string;
        date: string;
        location?: string;
        description?: string;
    }, req: any): Promise<import("./event.entity").Event>;
    approveEvent(id: number, body: {
        approved: boolean;
        notes?: string;
    }, req: any): Promise<import("./event.entity").Event>;
    deleteEvent(id: number, req: any): Promise<{
        message: string;
    }>;
}
