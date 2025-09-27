import { Repository } from 'typeorm';
import { InviteRequest } from './invite-request.entity';
import { AuthService } from './auth.service';
import { OtpService } from './otp.service';
import type { LoginDto as LoginDtoType } from './auth.service';
export declare class AuthController {
    private readonly authService;
    private readonly otpService;
    private readonly inviteRepo;
    constructor(authService: AuthService, otpService: OtpService, inviteRepo: Repository<InviteRequest>);
    validateRegistrationCode(body: {
        registrationCode: string;
    }): Promise<{
        valid: boolean;
        message: string;
        sessionId?: undefined;
        people?: undefined;
        otp?: undefined;
    } | {
        valid: boolean;
        sessionId: string;
        people: {
            name: string;
            last_name: string;
            father_name: string;
        };
        otp: string | null;
        message?: undefined;
    }>;
    sendOtp(body: {
        sessionId: string;
        name: string;
        last_name: string;
        father_name: string;
        email: string;
        password: string;
        country?: string;
        city?: string;
    }): Promise<{
        success: boolean;
        message: string;
        otp?: undefined;
    } | {
        success: boolean;
        message: string;
        otp: string | null;
    }>;
    verifyOtp(body: {
        sessionId: string;
        otp: string;
    }): Promise<{
        valid: boolean;
        message: string;
    } | {
        valid: boolean;
        message?: undefined;
    }>;
    completeRegistration(body: {
        sessionId: string;
        otp: string;
    }): Promise<{
        user: import("../user/user.entity").User;
        token: string;
    } | {
        success: boolean;
        message: string;
    }>;
    login(loginDto: LoginDtoType): Promise<{
        user: import("../user/user.entity").User;
        token: string;
    }>;
    googleAuth(): Promise<void>;
    googleAuthCallback(req: any): Promise<{
        redirect: string;
    }>;
    appleAuth(): Promise<void>;
    appleAuthCallback(req: any): Promise<{
        redirect: string;
    }>;
    requestInvite(body: {
        name: string;
        email: string;
        message?: string;
    }): Promise<{
        success: boolean;
        id: number;
    }>;
    listInviteRequests(): Promise<{
        items: InviteRequest[];
    }>;
    getProfile(req: any): Promise<any>;
    updateProfile(req: any, body: {
        country?: string;
        city?: string;
        name?: string;
        phone?: string;
    }): Promise<{
        success: boolean;
        user: import("../user/user.entity").User;
    }>;
}
