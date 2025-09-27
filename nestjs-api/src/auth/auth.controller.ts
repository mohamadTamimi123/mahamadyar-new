import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InviteRequest } from './invite-request.entity';
import { AuthService, RegisterDto, LoginDto } from './auth.service';
import { OtpService } from './otp.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { GoogleAuthGuard } from './guards/google.guard';
import { AppleAuthGuard } from './guards/apple.guard';
import type { LoginDto as LoginDtoType } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly otpService: OtpService,
    @InjectRepository(InviteRequest)
    private readonly inviteRepo: Repository<InviteRequest>,
  ) {}

  @Post('validate-code')
  async validateRegistrationCode(@Body() body: { registrationCode: string }) {
    const result = await this.otpService.validateRegistrationCode(body.registrationCode);
    
    if (!result.valid || !result.people) {
      return { valid: false, message: 'کد ثبت نام نامعتبر است' };
    }

    const sessionId = this.otpService.createOtpSession(body.registrationCode, result.people.id);
    
    return {
      valid: true,
      sessionId,
      people: {
        name: result.people.name,
        last_name: result.people.last_name,
        father_name: result.people.father?.name || '',
      },
      // For development - remove in production
      otp: this.otpService.getOtpForTesting(sessionId),
    };
  }

  @Post('send-otp')
  async sendOtp(@Body() body: { 
    sessionId: string;
    name: string;
    last_name: string;
    father_name: string;
    email: string;
    password: string;
    country?: string;
    city?: string;
  }) {
    const session = this.otpService.getSession(body.sessionId);
    
    if (!session) {
      return { success: false, message: 'جلسه منقضی شده است' };
    }

    // Update session with personal info
    this.otpService.updateSession(body.sessionId, {
      name: body.name,
      last_name: body.last_name,
      father_name: body.father_name,
      email: body.email,
      password: body.password,
      country: body.country,
      city: body.city,
    });

    // Generate and send OTP
    const otp = this.otpService.generateOtp();
    this.otpService.setOtpForSession(body.sessionId, otp);

    // TODO: Send OTP via SMS/Email
    console.log(`OTP for session ${body.sessionId}: ${otp}`);

    return { 
      success: true, 
      message: 'کد تایید ارسال شد',
      // For development - remove in production
      otp: this.otpService.getOtpForTesting(body.sessionId),
    };
  }

  @Post('verify-otp')
  async verifyOtp(@Body() body: { sessionId: string; otp: string }) {
    const isValid = this.otpService.verifyOtp(body.sessionId, body.otp);
    
    if (!isValid) {
      return { valid: false, message: 'کد OTP نامعتبر یا منقضی شده است' };
    }

    return { valid: true };
  }

  @Post('complete-registration')
  async completeRegistration(@Body() body: { 
    sessionId: string; 
    otp: string;
  }) {
    console.log('Complete registration called with:', { sessionId: body.sessionId, otp: body.otp });
    
    const session = this.otpService.getSession(body.sessionId);
    console.log('Session found:', session);
    
    if (!session) {
      console.log('No session found');
      return { success: false, message: 'جلسه منقضی شده است' };
    }

    // Verify OTP
    const isValidOtp = this.otpService.verifyOtp(body.sessionId, body.otp);
    console.log('OTP verification result:', isValidOtp);
    
    if (!isValidOtp) {
      console.log('Invalid OTP');
      return { success: false, message: 'کد تایید نامعتبر است' };
    }

    // Complete registration using session data
    const registerDto: RegisterDto = {
      email: session.email || '',
      name: session.name || '',
      last_name: session.last_name || '',
      father_name: session.father_name || '',
      password: session.password || '',
      phone: session.phone,
      registrationCode: session.registrationCode,
      country: session.country,
      city: session.city,
    };

    console.log('RegisterDto:', registerDto);

    try {
      const result = await this.authService.register(registerDto);
      console.log('Registration successful:', result);
      
      // Clean up session
      this.otpService.deleteSession(body.sessionId);

      return result;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  @Post('login')
  async login(@Body() loginDto: LoginDtoType) {
    return this.authService.login(loginDto);
  }

  // Google OAuth endpoints
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth() {
    // This will redirect to Google OAuth
  }

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleAuthCallback(@Request() req) {
    const result = await this.authService.handleOAuthLogin(req.user, 'google');
    
    // Redirect to frontend with token and user info
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const userInfo = encodeURIComponent(JSON.stringify(result.user));
    const token = encodeURIComponent(result.token);
    
    return {
      redirect: `${frontendUrl}/auth/oauth-callback?token=${token}&user=${userInfo}&provider=google`
    };
  }

  // Apple OAuth endpoints
  @Get('apple')
  @UseGuards(AppleAuthGuard)
  async appleAuth() {
    // This will redirect to Apple OAuth
  }

  @Get('apple/callback')
  @UseGuards(AppleAuthGuard)
  async appleAuthCallback(@Request() req) {
    const result = await this.authService.handleOAuthLogin(req.user, 'apple');
    
    // Redirect to frontend with token and user info
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const userInfo = encodeURIComponent(JSON.stringify(result.user));
    const token = encodeURIComponent(result.token);
    
    return {
      redirect: `${frontendUrl}/auth/oauth-callback?token=${token}&user=${userInfo}&provider=apple`
    };
  }

  // Minimal endpoint to accept invite requests (can be persisted later)
  @Post('request-invite')
  async requestInvite(@Body() body: { name: string; email: string; message?: string }) {
    const req = this.inviteRepo.create({
      name: body?.name,
      email: body?.email,
      message: body?.message ?? null,
      status: 'pending',
    });
    await this.inviteRepo.save(req);
    return { success: true, id: req.id };
  }

  @Get('invite-requests')
  async listInviteRequests() {
    const items = await this.inviteRepo.find({ order: { createdAt: 'DESC' } });
    return { items };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    return req.user;
  }

  @UseGuards(JwtAuthGuard)
  @Post('update-profile')
  async updateProfile(@Request() req, @Body() body: { 
    country?: string; 
    city?: string; 
    name?: string; 
    phone?: string; 
  }) {
    const userId = req.user.id;
    
    // Update user with new profile data
    const updatedUser = await this.authService.updateProfile(userId, body);
    
    return { success: true, user: updatedUser };
  }
}
