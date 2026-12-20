import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

import { RatingService } from '../service/rating.service';
import { CreateRatingDto } from '../dto/create-rating.dto';
import { UpdateRatingDto } from '../dto/update-rating.dto';

import { AuthGuard } from '../guard/auth.guard';
import type { AuthenticatedRequest } from '../guard/auth.guard';

@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(
    private readonly ratingService: RatingService,
  ) {}

  // 회원별 평점 조회
  @ApiOperation({
    summary: '회원별 평점 목록 조회',
    description: '특정 회원이 작성한 평점 목록을 조회합니다. 인증 없이 사용할 수 있습니다.',
  })
  @ApiParam({
    name: 'memberId',
    description: '회원 ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: '평점 목록 조회 성공',
    schema: {
      example: [
        {
          ratingId: 1,
          movieId: 550,
          score: 5,
          comment: '재미있게 본 영화입니다.',
          createdAt: '2026-11-24T00:00:00.000Z',
          updatedAt: '2026-11-24T00:00:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 404,
    description: 'MEMBER404_1 - 존재하지 않는 회원',
  })
  @Get('members/:memberId/ratings')
  async getMemberRatings(
    @Param('memberId', ParseIntPipe) memberId: number,
  ) {
    return this.ratingService.getRatingsByMember(memberId);
  }

  // 평점 등록
  @ApiOperation({
    summary: '평점 등록',
    description: '로그인한 회원이 영화에 평점을 등록합니다. 같은 영화에는 중복 등록할 수 없습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 201,
    description: 'COMMON201 - 평점 등록 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '평점 등록에 성공했습니다.',
        result: {
          ratingId: 1,
          memberId: 1,
          movieId: 550,
          score: 5,
          comment: '재미있게 본 영화입니다.',
          createdAt: '2026-11-24T00:00:00.000Z',
          updatedAt: '2026-11-24T00:00:00.000Z',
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
    description: 'AUTH401_2 - 토큰 없음 / AUTH401_3 - 유효하지 않은 토큰 / AUTH401_4 - 만료된 토큰',
  })
  @ApiResponse({
    status: 404,
    description: 'MEMBER404_1 - 존재하지 않는 회원',
  })
  @ApiResponse({
    status: 409,
    description: 'RATING409_1 - 이미 평점을 등록한 영화',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING409_1',
        message: '이미 평점을 등록한 영화입니다.',
        result: null,
      },
    },
  })
  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createRating(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateRatingDto,
  ) {
    const result = await this.ratingService.createRating(
      String(request.memberId),
      dto,
    );

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '평점 등록에 성공했습니다.',
      result,
    };
  }

  // 평점 수정
  @ApiOperation({
    summary: '평점 수정',
    description: '로그인한 회원이 본인이 작성한 평점을 수정합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiParam({
    name: 'ratingId',
    description: '수정할 평점 ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'COMMON200 - 평점 수정 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점 수정에 성공했습니다.',
        result: {
          ratingId: 1,
          memberId: 1,
          movieId: 550,
          score: 4,
          comment: '평점을 수정했습니다.',
          createdAt: '2026-11-24T00:00:00.000Z',
          updatedAt: '2026-11-24T01:00:00.000Z',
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
    status: 403,
    description: 'RATING403_1 - 다른 회원의 평점 수정 불가',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING403_1',
        message: '본인이 작성한 평점만 수정할 수 있습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'RATING404_1 - 존재하지 않는 평점',
  })
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateRating(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    const result = await this.ratingService.updateRating(
      String(request.memberId),
      String(ratingId),
      dto,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점 수정에 성공했습니다.',
      result,
    };
  }

  // 평점 삭제
  @ApiOperation({
    summary: '평점 삭제',
    description: '로그인한 회원이 본인이 작성한 평점을 삭제합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiParam({
    name: 'ratingId',
    description: '삭제할 평점 ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'COMMON200 - 평점 삭제 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점 삭제에 성공했습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 평점 ID',
  })
  @ApiResponse({
    status: 401,
    description: 'AUTH401_2 / AUTH401_3 / AUTH401_4 - 인증 실패',
  })
  @ApiResponse({
    status: 403,
    description: 'RATING403_1 - 다른 회원의 평점 삭제 불가',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING403_1',
        message: '본인이 작성한 평점만 삭제할 수 있습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'RATING404_1 - 존재하지 않는 평점',
  })
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteRating(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    await this.ratingService.deleteRating(
      String(request.memberId),
      String(ratingId),
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점 삭제에 성공했습니다.',
      result: null,
    };
  }
}