import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { AuthGuard } from '@nestjs/passport';
import { LoginDto, AuthResponse, CountryResponse } from './types';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('General')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Welcome Message' })
  getWelcome() {
    return {
      message: 'Welcome to the Country API',
      version: '1.0',
      docs: '/api/docs',
      health: 'OK',
    };
  }

  @Post('login')
  @ApiOperation({ summary: 'Login to get JWT' })
  @ApiResponse({
    status: 201,
    description: 'Login Successful',
    type: AuthResponse,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async login(@Body() body: LoginDto): Promise<AuthResponse> {
    return this.appService.login(body);
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @Get('country/:name')
  @ApiOperation({ summary: 'Get Country Info & Currency Rates' })
  @ApiResponse({
    status: 200,
    description: 'Found country data',
    type: CountryResponse,
  })
  @ApiResponse({ status: 404, description: 'Country not found' })
  async getCountry(@Param('name') name: string): Promise<CountryResponse> {
    return this.appService.getCountry(name);
  }
}
