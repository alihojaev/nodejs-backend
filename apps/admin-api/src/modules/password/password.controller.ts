import { Body, Controller, Post } from '@nestjs/common';
import { PasswordResetService } from '@core/auth/reset/password-reset.service';
import { IsString, MinLength } from 'class-validator';
 

export class RequestResetDto {
  @IsString()
  username!: string;
}

export class ResetPasswordDto {
  @IsString()
  token!: string;

  @IsString()
  @MinLength(3)
  newPassword!: string;
}

@Controller('password')
export class PasswordController {
  constructor(private readonly reset: PasswordResetService) {}

  @Post('request')
  request(@Body() dto: RequestResetDto) {
    return this.reset.createResetToken(dto.username);
  }

  @Post('reset')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.reset.resetPassword(dto.token, dto.newPassword);
  }
}


