// fusionauth.dto.ts
import {
  IsString,
  Matches,
  Length,
  IsOptional,
  IsArray,
} from 'class-validator';

export class SendOtpDto {
  @Matches(/^\+[1-9]\d{7,14}$/, {
    message: 'Phone must be in E.164 format, e.g. +919876543210',
  })
  phone_number: string;
}

export class VerifyOtpDto extends SendOtpDto {
  @IsString()
  @Length(4, 10)
  otp: string;
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  access_profile?: string[];
}
