import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';

import { AuthService } from '../service/auth.service';
import { LoginRequestDto } from '../dto/login-request.dto';

import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('인증')
@Controller('auth')

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}


  @ApiOperation({
  summary: '이메일 로그인',
  description:
    '이메일과 비밀번호로 로그인하고 Access Token을 발급받습니다. 발급받은 토큰은 Authorize 버튼에 입력하여 사용할 수 있습니다.',
  })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginRequestDto) {
    const result = await this.authService.login(dto);

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '로그인에 성공했습니다.',
      result,
    };
  }
}