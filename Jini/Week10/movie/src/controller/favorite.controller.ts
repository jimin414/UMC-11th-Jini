import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';

import { CreateFavoriteDto } from '../dto/create-favorite.dto';
import { AuthGuard } from '../guard/auth.guard';
import { FavoriteService } from '../service/favorite.service';

interface AuthenticatedRequest extends Request {
  memberId: string | number;
}

@ApiTags('즐겨찾기')
@ApiBearerAuth('bearerAuth')
@ApiResponse({
  status: 401,
  description:
    'AUTH401_2 - 토큰 없음 / AUTH401_3 - 유효하지 않은 토큰 / AUTH401_4 - 만료된 토큰',
  schema: {
    example: {
      isSuccess: false,
      code: 'AUTH401_2',
      message: '로그인이 필요한 요청입니다.',
      result: null,
    },
  },
})
@Controller('favorites')
@UseGuards(AuthGuard)
export class FavoriteController {
  constructor(
    private readonly favoriteService: FavoriteService,
  ) {}

  // 즐겨찾기 등록
  @ApiOperation({
    summary: '즐겨찾기 등록',
    description:
      '로그인한 회원이 TMDB 영화를 즐겨찾기에 추가합니다.',
  })
  @ApiResponse({
    status: 201,
    description: 'COMMON201 - 즐겨찾기 등록 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '즐겨찾기를 등록했습니다.',
        result: {
          favoriteId: '1',
          movieId: '550',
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
    status: 404,
    description: 'MEMBER404_1 - 존재하지 않는 회원',
  })
  @ApiResponse({
    status: 409,
    description: 'FAVORITE409_1 - 이미 즐겨찾기한 영화',
    schema: {
      example: {
        isSuccess: false,
        code: 'FAVORITE409_1',
        message: '이미 이 영화를 즐겨찾기하셨습니다.',
        result: null,
      },
    },
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateFavoriteDto,
  ) {
    const memberId = String(request.memberId);

    const result = await this.favoriteService.create(
      memberId,
      dto,
    );

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '즐겨찾기를 등록했습니다.',
      result,
    };
  }

  // 내 즐겨찾기 목록 조회
  @ApiOperation({
    summary: '내 즐겨찾기 목록 조회',
    description:
      '로그인한 회원이 등록한 즐겨찾기 영화 목록을 조회합니다.',
  })
  @ApiResponse({
    status: 200,
    description: 'COMMON200 - 즐겨찾기 목록 조회 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '내 즐겨찾기 목록을 조회했습니다.',
        result: [
          {
            favoriteId: '1',
            movieId: '550',
            createdAt: '2026-11-24T00:00:00.000Z',
          },
        ],
      },
    },
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  async getMyFavorites(
    @Req() request: AuthenticatedRequest,
  ) {
    const memberId = String(request.memberId);

    const result =
      await this.favoriteService.getMyFavorites(memberId);

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '내 즐겨찾기 목록을 조회했습니다.',
      result,
    };
  }

  // 특정 영화 즐겨찾기 여부 조회
  @ApiOperation({
    summary: '즐겨찾기 여부 조회',
    description:
      '로그인한 회원이 특정 영화를 즐겨찾기했는지 확인합니다.',
  })
  @ApiParam({
    name: 'movieId',
    description: 'TMDB 영화 ID',
    example: 550,
  })
  @ApiResponse({
    status: 200,
    description: 'COMMON200 - 즐겨찾기 여부 조회 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '즐겨찾기 여부를 조회했습니다.',
        result: {
          isFavorite: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 영화 ID',
  })
  @Get(':movieId')
  @HttpCode(HttpStatus.OK)
  async getStatus(
    @Req() request: AuthenticatedRequest,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    const memberId = String(request.memberId);

    const result = await this.favoriteService.getStatus(
      memberId,
      movieId,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기 여부를 조회했습니다.',
      result,
    };
  }

  // 즐겨찾기 해제
  @ApiOperation({
    summary: '즐겨찾기 해제',
    description:
      '로그인한 회원의 즐겨찾기 목록에서 특정 영화를 삭제합니다.',
  })
  @ApiParam({
    name: 'movieId',
    description: '즐겨찾기를 해제할 TMDB 영화 ID',
    example: 550,
  })
  @ApiResponse({
    status: 200,
    description: 'COMMON200 - 즐겨찾기 해제 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '즐겨찾기를 해제했습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 영화 ID',
  })
  @ApiResponse({
    status: 404,
    description: 'FAVORITE404_1 - 즐겨찾기하지 않은 영화',
    schema: {
      example: {
        isSuccess: false,
        code: 'FAVORITE404_1',
        message: '즐겨찾기한 영화를 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @Delete(':movieId')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: AuthenticatedRequest,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    const memberId = String(request.memberId);

    await this.favoriteService.delete(memberId, movieId);

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기를 해제했습니다.',
      result: null,
    };
  }
}