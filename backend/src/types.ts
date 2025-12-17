import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export interface User {
  username: string;
  email: string;
  password: string;
}

export class LoginDto {
  @ApiProperty({ example: 'admin', description: 'Username or Email' })
  @IsString()
  @IsNotEmpty()
  usernameOrEmail: string;

  @ApiProperty({ example: '123456', description: 'User password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class AuthResponse {
  @ApiProperty({ description: 'JWT Access Token' })
  access_token: string;
}

export class CurrencyInfo {
  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: Number, nullable: true })
  exchangeRateToUSD: number | null;
}

export class CountryResponse {
  @ApiProperty()
  fullName: string;

  @ApiProperty()
  population: number;

  @ApiProperty({ type: [CurrencyInfo] })
  currencies: CurrencyInfo[];
}

export interface JwtPayload {
  username: string;
  sub: number;
}

export interface RestCountryData {
  name: { official: string; common: string };
  population: number;
  currencies: Record<string, { name: string; symbol: string }>;
}

export interface FixerResponse {
  success: boolean;
  rates: Record<string, number>;
}
