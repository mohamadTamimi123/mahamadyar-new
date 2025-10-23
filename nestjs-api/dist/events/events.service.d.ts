import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { People } from '../people/people.entity';
import { FamilyBranch } from '../family-branch/family-branch.entity';
import { User } from '../user/user.entity';
export declare class EventsService {
    private repo;
    private peopleRepo;
    private familyBranchRepo;
    private userRepo;
    constructor(repo: Repository<Event>, peopleRepo: Repository<People>, familyBranchRepo: Repository<FamilyBranch>, userRepo: Repository<User>);
    list(group_id?: number): Promise<Event[]>;
    create(data: Partial<Event>): Promise<Event>;
    getTodayEvents(): Promise<Event[]>;
    generateBirthdayAndDeathEvents(userId?: number): Promise<void>;
    getPendingApprovals(): Promise<Event[]>;
    approveEvent(id: number, approverId: number, approved: boolean, notes?: string): Promise<Event>;
    deleteEvent(id: number): Promise<{
        message: string;
    }>;
}
