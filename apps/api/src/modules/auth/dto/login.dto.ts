import { IsEmail, IsString, IsOptional, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @ApiProperty({ example: 'MotDePasse123!' })
  @IsString()
  password: string;

  @ApiPropertyOptional({ example: '123456', description: 'Code MFA (si activé)' })
  @IsOptional()
  @IsString()
  @Length(6, 6)
  mfaCode?: string;
}
