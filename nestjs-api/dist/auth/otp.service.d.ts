import { Repository } from 'typeorm';
import { People } from '../people/people.entity';
export interface OtpSession {
    registrationCode: string;
    peopleId: number;
    otp: string;
    expiresAt: Date;
    email?: string;
    name?: string;
    last_name?: string;
    father_name?: string;
    password?: string;
    country?: string;
    city?: string;
    phone?: string;
}
export declare class OtpService {
    private peopleRepository;
    private otpSessions;
    constructor(peopleRepository: Repository<People>);
    validateRegistrationCode(registrationCode: string): Promise<{
        valid: boolean;
        people?: People;
    }>;
    generateOtp(): string;
    createOtpSession(registrationCode: string, peopleId: number): string;
    verifyOtp(sessionId: string, otp: string): boolean;
    getSession(sessionId: string): OtpSession | null;
    updateSession(sessionId: string, data: Partial<OtpSession>): boolean;
    deleteSession(sessionId: string): void;
    setOtpForSession(sessionId: string, otp: string): boolean;
    getOtpForTesting(sessionId: string): string | null;
}
