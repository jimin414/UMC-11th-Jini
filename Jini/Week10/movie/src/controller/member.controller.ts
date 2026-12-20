import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiOperation,
  ApiTags,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

import { MemberService } from '../service/member.service';
import { CreateMemberDto } from '../dto/create-member.dto';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto';

import { AuthGuard } from '../guard/auth.guard';
import type { AuthenticatedRequest } from '../guard/auth.guard';

@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(
    private readonly memberService: MemberService,
  ) {}

  // 내 정보 조회
  @ApiOperation({
    summary: '내 정보 조회',
    description: 'JWT 토큰으로 인증된 회원의 정보를 조회합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: 'COMMON200 - 회원 정보 조회 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 조회했습니다.',
        result: {
          memberId: 1,
          email: 'week09@umc.com',
          nickname: '영화구주차',
          createdAt: '2026-11-24T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'AUTH401_2 / AUTH401_3 / AUTH401_4 - 인증 실패',
    schema: {
      example: {
        isSuccess: false,
        code: 'AUTH401_2',
        message: '로그인이 필요한 요청입니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'MEMBER404_1 - 존재하지 않는 회원',
  })
  @Get('me')
  @UseGuards(AuthGuard)
  async getMyInfo(@Req() request: AuthenticatedRequest) {
    const result = await this.memberService.getMyInfo(
      request.memberId,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 조회했습니다.',
      result,
    };
  }

  // 내 정보 수정
  @ApiOperation({
    summary: '내 정보 수정',
    description: '로그인한 회원의 닉네임을 수정합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: 'COMMON200 - 회원 정보 수정 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 수정했습니다.',
        result: {
          memberId: 1,
          email: 'week09@umc.com',
          nickname: '수정된닉네임',
          createdAt: '2026-11-24T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '요청 데이터 유효성 검사 실패',
  })
  @ApiResponse({
    status: 401,
    description: 'AUTH401_2 / AUTH401_3 / AUTH401_4 - 인증 실패',
  })
  @ApiResponse({
    status: 404,
    description: 'MEMBER404_1 - 존재하지 않는 회원',
  })
  @ApiResponse({
    status: 409,
    description: 'MEMBER409_1 - 이미 사용 중인 닉네임',
    schema: {
      example: {
        isSuccess: false,
        code: 'MEMBER409_1',
        message: '이미 사용 중인 닉네임입니다.',
        result: null,
      },
    },
  })
  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @Req() request: AuthenticatedRequest,
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const result = await this.memberService.updateMyInfo(
      request.memberId,
      dto,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 수정했습니다.',
      result,
    };
  }

  // 닉네임 중복 확인
  @ApiOperation({
    summary: '닉네임 중복 확인',
    description: '입력한 닉네임을 사용할 수 있는지 확인합니다.',
  })
  @ApiParam({
    name: 'nickname',
    description: '확인할 닉네임',
    example: '영화구주차',
  })
  @ApiResponse({
    status: 200,
    description: '닉네임 중복 확인 성공',
    schema: {
      example: {
        available: true,
      },
    },
  })
  @Get('nickname/:nickname')
  async checkNickname(
    @Param('nickname') nickname: string,
  ) {
    return this.memberService.checkNickname(nickname);
  }

  // 이메일 중복 확인
  @ApiOperation({
    summary: '이메일 중복 확인',
    description: '입력한 이메일을 사용할 수 있는지 확인합니다.',
  })
  @ApiParam({
    name: 'email',
    description: '확인할 이메일',
    example: 'week09@umc.com',
  })
  @ApiResponse({
    status: 200,
    description: '이메일 중복 확인 성공',
    schema: {
      example: {
        available: true,
      },
    },
  })
  @Get('email/:email')
  async checkEmail(
    @Param('email') email: string,
  ) {
    return this.memberService.checkEmail(email);
  }

  // 회원가입
  @ApiOperation({
    summary: '회원가입',
    description: '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰 없이 호출할 수 있는 공개 API입니다.',
  })
  @ApiResponse({
    status: 201,
    description: '회원가입 성공',
    schema: {
      example: {
        memberId: '1',
        email: 'week09@umc.com',
        nickname: '영화구주차',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '요청 데이터 유효성 검사 실패',
  })
  @ApiResponse({
    status: 409,
    description: '이미 사용 중인 이메일 또는 닉네임',
  })
  @Post()
  async signUp(@Body() dto: CreateMemberDto) {
    return this.memberService.signUp(dto);
  }
}