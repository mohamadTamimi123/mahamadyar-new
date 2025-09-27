import { PeopleService } from './people.service';
import { People } from './people.entity';
export declare class PeopleController {
    private readonly peopleService;
    constructor(peopleService: PeopleService);
    findAll(withParam?: string): Promise<People[]>;
    findOne(id: number, withParam?: string): Promise<People>;
    findByFatherId(fatherId: number): Promise<People[]>;
    findByRegistrationCode(registrationCode: string): Promise<People>;
    getImmediateFamily(id: number): Promise<{
        person: People;
        father?: People;
        spouse?: People;
        children: People[];
    }>;
    getFamilyTree(id: number): Promise<People[]>;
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
    create(peopleData: Partial<People>, req: any): Promise<People>;
    update(id: number, peopleData: Partial<People>): Promise<People>;
    remove(id: number): Promise<void>;
    addSpouse(id: number, spouseData: {
        name: string;
        last_name: string;
    }, req: any): Promise<People>;
    uploadPhoto(id: number, file: Express.Multer.File, body: {
        caption?: string;
    }): Promise<import("../photo/photo.entity").Photo>;
    deletePhoto(id: number, photoId: number): Promise<void>;
}
