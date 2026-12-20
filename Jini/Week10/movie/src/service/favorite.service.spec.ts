import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiException } from '../exception/api.exception';
import { Favorite } from '../entity/favorite.entity';
import { Member } from '../entity/member.entity';
import { FavoriteService } from './favorite.service';

describe('FavoriteService', () => {
  let favoriteService: FavoriteService;

  // 가짜 Repository 생성
  const favoriteRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const memberRepository = {
    findOne: jest.fn(),
  };

  const member = {
    memberId: '1',
    email: 'week09@umc.com',
    password: 'test-password',
    nickname: '영화조아',
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          FavoriteService,
          {
            provide: getRepositoryToken(Favorite),
            useValue: favoriteRepository,
          },
          {
            provide: getRepositoryToken(Member),
            useValue: memberRepository,
          },
        ],
      }).compile();

    favoriteService =
      module.get<FavoriteService>(FavoriteService);
  });

  it('아직 즐겨찾기하지 않은 영화면 즐겨찾기를 저장한다', async () => {
    // given: 회원이 존재하고 아직 즐겨찾기하지 않은 상황
    memberRepository.findOne.mockResolvedValue(member);

    favoriteRepository.findOne.mockResolvedValue(null);

    favoriteRepository.create.mockReturnValue({
      member,
      movieId: 550,
    });

    favoriteRepository.save.mockResolvedValue({
      favoriteId: 1,
      movieId: 550,
      createdAt: new Date('2026-09-13T21:00:00.000Z'),
    });

    // when: 즐겨찾기 등록
    const response = await favoriteService.create('1', {
      movieId: 550,
    });

    // then: 영화 ID와 저장 함수 호출 여부 확인
    expect(response.movieId).toBe(550);
    expect(favoriteRepository.save).toHaveBeenCalledTimes(1);
  });

  it('이미 즐겨찾기한 영화면 예외를 던지고 저장하지 않는다', async () => {
    // given: 이미 같은 영화를 즐겨찾기한 상황
    memberRepository.findOne.mockResolvedValue(member);

    favoriteRepository.findOne.mockResolvedValue({
      favoriteId: 1,
      movieId: 550,
    });

    // when & then: 예외 발생 확인
    await expect(
      favoriteService.create('1', { movieId: 550 }),
    ).rejects.toThrow(ApiException);

    // 저장 함수가 호출되지 않았는지 확인
    expect(favoriteRepository.save).not.toHaveBeenCalled();
  });
});