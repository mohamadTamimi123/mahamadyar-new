import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-apple';

@Injectable()
export class AppleStrategy extends PassportStrategy(Strategy, 'apple') {
  constructor() {
    super({
      clientID: process.env.APPLE_CLIENT_ID || 'your-apple-client-id',
      teamID: process.env.APPLE_TEAM_ID || 'your-apple-team-id',
      keyID: process.env.APPLE_KEY_ID || 'your-apple-key-id',
      privateKeyString: process.env.APPLE_PRIVATE_KEY || 'your-apple-private-key',
      callbackURL: process.env.APPLE_CALLBACK_URL || 'http://localhost:5008/auth/apple/callback',
      scope: ['name', 'email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    idToken: any,
    profile: any,
    done: any,
  ): Promise<any> {
    const user = {
      appleId: idToken.sub,
      email: idToken.email,
      firstName: profile?.name?.firstName || '',
      lastName: profile?.name?.lastName || '',
      accessToken,
      refreshToken,
    };
    done(null, user);
  }
}
