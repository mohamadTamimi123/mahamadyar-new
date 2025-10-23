import { User } from '../user/user.entity';
import { People } from '../people/people.entity';
export declare class FamilyBranch {
    id: number;
    name: string;
    description: string;
    generation_level: number;
    branch_color: string;
    is_active: boolean;
    created_by_user_id: number;
    root_person_id: number;
    parent_branch_id: number;
    middle_admin_user_id: number;
    branch_head_id: number;
    createdByUser: User;
    middleAdminUser: User;
    branchHead: User;
    rootPerson: People;
    parentBranch: FamilyBranch;
    subBranches: FamilyBranch[];
    members: People[];
    members_count?: number;
    createdAt: Date;
    updatedAt: Date;
}
