import { Group } from '../groups/group.entity';
import { User } from '../user/user.entity';
export declare class Event {
    id: number;
    group_id: number | null;
    group: Group | null;
    type: string;
    title: string;
    date: Date;
    location: string;
    description: string;
    requires_approval: boolean;
    is_approved: boolean;
    requested_by_user_id: number | null;
    requestedByUser: User;
    approved_by_user_id: number | null;
    approvedByUser: User;
    approval_notes: string | null;
    approved_at: Date | null;
    is_auto_generated: boolean;
    related_person_id: number | null;
    createdAt: Date;
    updatedAt: Date;
}
