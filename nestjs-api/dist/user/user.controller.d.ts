import { UserService } from './user.service';
import { User } from './user.entity';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    getProfile(req: any): Promise<User>;
    updateProfile(req: any, userData: Partial<User>): Promise<User>;
}
