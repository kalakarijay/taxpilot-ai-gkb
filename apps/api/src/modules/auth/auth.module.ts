import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';
import { TokensService } from './tokens.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';

const providers: any[] = [AuthService, PasswordService, TokensService, JwtStrategy];
// Only wire the Google strategy when credentials are configured.
if (process.env.GOOGLE_CLIENT_ID) providers.push(GoogleStrategy);

@Module({
  imports: [
    PassportModule,
    ConfigModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({ secret: c.get('jwt.accessSecret') }),
    }),
  ],
  controllers: [AuthController],
  providers,
  exports: [AuthService, TokensService],
})
export class AuthModule {}
