import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from '@core/auth/auth.service';
import { AuthTokensService } from '@core/auth/tokens/auth-tokens.service';
import { AuthGuard } from '@nestjs/passport';
import { IsString, MinLength } from 'class-validator';
 

export class LoginDto {
  @IsString()
  username!: string;

  @IsString()
  @MinLength(3)
  password!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService, private readonly tokens: AuthTokensService) {}

  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: any) {
    const user = await this.authService.validateUser(dto.username, dto.password);
    return this.tokens.issueTokens({ sub: user.id, username: user.username }, { ip: req.ip, userAgent: req.headers['user-agent'] });
  }

  @Post('refresh')
  @UseGuards(AuthGuard('jwt'))
  refresh(@Body('refreshToken') refreshToken: string, @Req() req: any) {
    return this.tokens.rotateRefreshToken(req.user.userId, refreshToken, { ip: req.ip, userAgent: req.headers['user-agent'] });
  }
}


