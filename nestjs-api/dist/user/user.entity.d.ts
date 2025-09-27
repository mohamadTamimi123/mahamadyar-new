import { People } from '../people/people.entity';
import { Photo } from '../photo/photo.entity';
import { FamilyBranch } from '../family-branch/family-branch.entity';
import { Group } from '../groups/group.entity';
export declare class User {
    id: number;
    email: string;
    name: string;
    last_name: string;
    father_name: string;
    oauth_provider: string;
    oauth_id: string;
    password: string;
    phone: string;
    people_id: number;
    people: People;
    photos: Photo[];
    familyBranches: FamilyBranch[];
    createdGroups: Group[];
    groups: Group[];
    role: string;
    country: string;
    city: string;
    calendar_tokens: any;
    createdAt: Date;
    updatedAt: Date;
}
