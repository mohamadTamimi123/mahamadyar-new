import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { People } from '../people/people.entity';
export declare class EventsService {
    private repo;
    private peopleRepo;
    constructor(repo: Repository<Event>, peopleRepo: Repository<People>);
    list(group_id?: number): Promise<Event[]>;
    create(data: Partial<Event>): Promise<Event>;
    getTodayEvents(): Promise<Event[]>;
    generateBirthdayAndDeathEvents(): Promise<void>;
    getPendingApprovals(): Promise<Event[]>;
    approveEvent(id: number, approverId: number, approved: boolean, notes?: string): Promise<Event>;
}
