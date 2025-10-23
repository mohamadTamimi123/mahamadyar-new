import { Repository } from 'typeorm';
import { People } from './people.entity';
import { User } from '../user/user.entity';
import { Photo } from '../photo/photo.entity';
import { ActivityLogService } from '../activity-log/activity-log.service';
export declare class PeopleService {
    private peopleRepository;
    private userRepository;
    private photoRepository;
    private activityLogService;
    constructor(peopleRepository: Repository<People>, userRepository: Repository<User>, photoRepository: Repository<Photo>, activityLogService: ActivityLogService);
    findAll(): Promise<People[]>;
    findAllWithRelations(withParam: string): Promise<People[]>;
    findOne(id: number, withParam?: string): Promise<People | null>;
    create(peopleData: Partial<People>, ipAddress?: string, userAgent?: string): Promise<People>;
    private generateUniqueRegistrationCode;
    update(id: number, peopleData: Partial<People>): Promise<People>;
    remove(id: number): Promise<void>;
    findAllWithFathers(): Promise<People[]>;
    findAllWithChildren(): Promise<People[]>;
    findByFatherId(fatherId: number): Promise<People[]>;
    findRootPeople(): Promise<People[]>;
    findByRegistrationCode(registrationCode: string): Promise<People | null>;
    getImmediateFamily(personId: number): Promise<{
        person: People;
        father?: People;
        spouse?: People;
        children: People[];
    }>;
    getUserFamily(userId: number): Promise<People[]>;
    completeProfile(id: number, updateData: {
        birth_date?: string;
        birth_place?: string;
        job?: string;
        current_location?: string;
        profile_photo?: string;
        spouse_name?: string;
        spouse_last_name?: string;
        is_deceased?: boolean;
        death_date?: string;
    }): Promise<People>;
    getFamilyTree(personId: number): Promise<People[]>;
    addSpouse(personId: number, spouseData: {
        name: string;
        last_name: string;
    }, ipAddress?: string, userAgent?: string): Promise<People>;
    addPhoto(personId: number, file: Express.Multer.File, caption?: string): Promise<Photo>;
    removePhoto(personId: number, photoId: number): Promise<void>;
}
