import { HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { RatingService } from './rating.service';
import { MemberRepository } from '../repository/member.repository';
import { ApiException } from '../exception/api.exception';

describe('RatingService', () => {
  let ratingService: RatingService;

  const memberRepository = {
    existsMemberById: jest.fn(),
    findRatingByMemberAndMovie: jest.fn(),
    saveRating: jest.fn(),
    findRatingById: jest.fn(),
    updateRating: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          RatingService,
          {
            provide: MemberRepository,
            useValue: memberRepository,
          },
        ],
      }).compile();

    ratingService = module.get<RatingService>(
      RatingService,
    );
  });

  // 테스트 1. 평점 중복 등록 방지
  it('이미 평점을 등록한 영화에는 중복 등록할 수 없다', async () => {
    // given
    memberRepository.existsMemberById.mockResolvedValue(true);

    memberRepository.findRatingByMemberAndMovie.mockResolvedValue({
      ratingId: '1',
      memberId: '1',
      movieId: '550',
      score: 5,
    });

    // when
    const result = ratingService.createRating('1', {
      movieId: 550,
      score: 4,
      comment: '중복 등록 테스트',
    });

    // then
    await expect(result).rejects.toThrow(ApiException);

    await expect(result).rejects.toMatchObject({
      status: HttpStatus.CONFLICT,
      code: 'RATING409_1',
      message: '이미 평점을 등록한 영화입니다.',
    });

    expect(
      memberRepository.saveRating,
    ).not.toHaveBeenCalled();
  });

  // 테스트 2. 다른 회원의 평점 수정 방지
  it('다른 회원이 작성한 평점은 수정할 수 없다', async () => {
    // given
    memberRepository.findRatingById.mockResolvedValue({
      ratingId: '1',
      memberId: '1',
      movieId: '550',
      score: 5,
    });

    // when: 회원 2가 회원 1의 평점 수정 시도
    const result = ratingService.updateRating(
      '2',
      '1',
      {
        score: 3,
        comment: '다른 회원의 수정 시도',
      },
    );

    // then
    await expect(result).rejects.toThrow(ApiException);

    await expect(result).rejects.toMatchObject({
      status: HttpStatus.FORBIDDEN,
      code: 'RATING403_1',
      message: '본인이 작성한 평점만 수정할 수 있습니다.',
    });

    expect(
      memberRepository.updateRating,
    ).not.toHaveBeenCalled();
  });
});