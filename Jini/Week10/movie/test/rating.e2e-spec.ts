import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  TypeOrmModule,
  getRepositoryToken,
} from '@nestjs/typeorm';

import request from 'supertest';
import {
  Repository,
  getMetadataArgsStorage,
} from 'typeorm';

import { RatingController } from '../src/controller/rating.controller';
import { RatingService } from '../src/service/rating.service';
import { MemberRepository } from '../src/repository/member.repository';

import { Member } from '../src/entity/member.entity';
import { Rating } from '../src/entity/rating.entity';
import { Favorite } from '../src/entity/favorite.entity';

import { AuthGuard } from '../src/guard/auth.guard';
import { HttpExceptionFilter } from '../src/filter/http-exception.filter';

describe('Rating API (e2e)', () => {
  let app: INestApplication;
  let memberRepository: Repository<Member>;
  let ratingRepository: Repository<Rating>;

  let accessToken: string;
  let memberId: string;

  const changedColumns: Array<{
    options: { type?: any };
    originalType: any;
  }> = [];

  beforeAll(async () => {
    // 테스트 DB에서 사용할 수 있도록 컬럼 타입 임시 변경
    const columns = getMetadataArgsStorage().columns;

    for (const column of columns) {
      if (
        [Member, Favorite, Rating].includes(
          column.target as typeof Member,
        ) &&
        (
          column.options.type === 'bigint' ||
          column.options.type === 'tinyint'
        )
      ) {
        changedColumns.push({
          options: column.options,
          originalType: column.options.type,
        });

        column.options.type = 'integer';
      }
    }

    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqljs',
          autoSave: false,
          entities: [Member, Rating, Favorite],
          synchronize: true,
          retryAttempts: 1,
        }),

        TypeOrmModule.forFeature([
          Member,
          Rating,
          Favorite,
        ]),

        JwtModule.register({
          global: true,
          secret: 'test-secret-for-e2e-only',
          signOptions: {
            expiresIn: 3600,
          },
        }),
      ],

      controllers: [RatingController],

      providers: [
        RatingService,
        MemberRepository,
        AuthGuard,
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.useGlobalFilters(
      new HttpExceptionFilter(),
    );

    await app.init();

    memberRepository = moduleRef.get<Repository<Member>>(
      getRepositoryToken(Member),
    );

    ratingRepository = moduleRef.get<Repository<Rating>>(
      getRepositoryToken(Rating),
    );

    // 테스트용 회원 생성
    const member = await memberRepository.save(
      memberRepository.create({
        email: 'rating-test@umc.com',
        password: 'test-password',
        nickname: '평점테스트회원',
      }),
    );

    memberId = String(member.memberId);

    // 테스트용 JWT 발급
    const jwtService = moduleRef.get(JwtService);

    accessToken = jwtService.sign({
      sub: memberId,
      email: member.email,
    });
  }, 30000);

  beforeEach(async () => {
    // 각 테스트 실행 전 평점 데이터 초기화
    await ratingRepository.clear();
  });

  afterAll(async () => {
    try {
      if (app) {
        await app.close();
      }
    } finally {
      // 변경했던 엔티티 컬럼 타입 복구
      for (const column of changedColumns) {
        column.options.type = column.originalType;
      }
    }
  });

  // 테스트 1. 토큰 없이 평점 등록
  it('POST /ratings - 토큰이 없으면 401을 반환한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .send({
        movieId: 550,
        score: 5,
        comment: '인증 없이 평점 등록',
      })
      .expect(401);

    expect(response.body.isSuccess).toBe(false);
    expect(response.body.code).toBe('AUTH401_2');

    // 실제 DB에 저장되지 않았는지 확인
    expect(await ratingRepository.count()).toBe(0);
  });

  // 테스트 2. 유효한 토큰으로 평점 등록
  it('POST /ratings - 유효한 토큰으로 요청하면 201을 반환한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .set(
        'Authorization',
        `Bearer ${accessToken}`,
      )
      .send({
        movieId: 550,
        score: 5,
        comment: '정상 평점 등록 테스트',
      })
      .expect(201);

    expect(response.body.isSuccess).toBe(true);
    expect(response.body.code).toBe('COMMON201');

    expect(response.body.result.movieId).toBe(550);
    expect(response.body.result.score).toBe(5);

    expect(response.body.result.memberId).toBe(
      Number(memberId),
    );

    // 실제 DB에 평점이 저장되었는지 확인
    expect(await ratingRepository.count()).toBe(1);

    const savedRating = await ratingRepository.findOne({
      where: {
        memberId,
        movieId: '550',
      },
    });

    expect(savedRating).not.toBeNull();
    expect(savedRating?.score).toBe(5);
    expect(savedRating?.comment).toBe(
      '정상 평점 등록 테스트',
    );
  });
});