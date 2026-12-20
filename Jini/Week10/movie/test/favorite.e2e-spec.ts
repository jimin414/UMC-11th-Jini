import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import {
  TypeOrmModule,
  getRepositoryToken,
} from '@nestjs/typeorm';
import request from 'supertest';
import {
  Repository,
  getMetadataArgsStorage,
} from 'typeorm';

import { FavoriteController } from '../src/controller/favorite.controller';
import { Favorite } from '../src/entity/favorite.entity';
import { Member } from '../src/entity/member.entity';
import { Rating } from '../src/entity/rating.entity';
import { HttpExceptionFilter } from '../src/filter/http-exception.filter';
import { FavoriteService } from '../src/service/favorite.service';
import { AuthGuard } from '../src/guard/auth.guard';

describe('즐겨찾기 API (통합 테스트)', () => {
  let app: INestApplication;
  let memberRepository: Repository<Member>;
  let favoriteRepository: Repository<Favorite>;
  let member: Member;
  let authorization: string;

  // 테스트 환경에서만 DB 컬럼 타입 변경
  const changedColumns: Array<{
    options: { type?: any };
    originalType: any;
  }> = [];

  beforeAll(async () => {
    // MySQL의 bigint, tinyint를 SQLite의 integer로 변경
    const columns = getMetadataArgsStorage().columns;

    for (const column of columns) {
      if (
        [Member, Favorite, Rating].includes(
          column.target as typeof Member,
        ) &&
        (column.options.type === 'bigint' ||
          column.options.type === 'tinyint')
      ) {
        changedColumns.push({
          options: column.options,
          originalType: column.options.type,
        });

        column.options.type = 'integer';
      }
    }

    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [
          // 테스트 전용 메모리 DB
          TypeOrmModule.forRoot({
            type: 'sqljs',
            autoSave: false,
            entities: [Member, Favorite, Rating],
            synchronize: true,
            retryAttempts: 1,
          }),

          TypeOrmModule.forFeature([
            Member,
            Favorite,
            Rating,
          ]),

          // 테스트 전용 JWT 설정
          JwtModule.register({
            global: true,
            secret: 'test-secret-for-e2e-only',
            signOptions: {
              expiresIn: 3600,
            },
          }),
        ],

        controllers: [FavoriteController],

        providers: [
          FavoriteService,
          AuthGuard,
        ],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.useGlobalFilters(new HttpExceptionFilter());

    await app.init();

    memberRepository = moduleFixture.get(
      getRepositoryToken(Member),
    );

    favoriteRepository = moduleFixture.get(
      getRepositoryToken(Favorite),
    );

    // 테스트용 회원 생성
    member = await memberRepository.save(
      memberRepository.create({
        email: 'test@umc.com',
        password: 'test-password',
        nickname: '테스트회원',
      }),
    );

    // 테스트용 JWT 발급
    const jwtService = moduleFixture.get(JwtService);

    const token = await jwtService.signAsync({
      sub: String(member.memberId),
      email: member.email,
    });

    authorization = `Bearer ${token}`;
  }, 30000);

  // 각 테스트 실행 전 즐겨찾기 데이터 초기화
  beforeEach(async () => {
    await favoriteRepository.clear();
  });

  // 테스트 종료 후 앱 종료 및 타입 복구
  afterAll(async () => {
    try {
      if (app) {
        await app.close();
      }
    } finally {
      for (const column of changedColumns) {
        column.options.type = column.originalType;
      }
    }
  });

  // 테스트 1. 토큰 없이 즐겨찾기 등록
  it('토큰 없이 POST /favorites를 호출하면 401을 반환한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/favorites')
      .send({
        movieId: 550,
      })
      .expect(401);

    expect(response.body.code).toBe('AUTH401_2');
  });

  // 테스트 2. 토큰을 포함하여 즐겨찾기 등록
  it('토큰을 담아 POST /favorites를 호출하면 201을 반환한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/favorites')
      .set('Authorization', authorization)
      .send({
        movieId: 550,
      })
      .expect(201);

    expect(response.body.code).toBe('COMMON201');

    expect(
      Number(response.body.result.movieId),
    ).toBe(550);

    expect(await favoriteRepository.count()).toBe(1);
  });

  // 테스트 3. 중복 즐겨찾기 등록
  it('이미 즐겨찾기한 영화를 등록하면 409를 반환한다', async () => {
    // given: 이미 즐겨찾기한 영화가 존재
    await favoriteRepository.save(
      favoriteRepository.create({
        member,
        movieId: '550',
      }),
    );

    // when: 같은 영화 다시 등록
    const response = await request(app.getHttpServer())
      .post('/favorites')
      .set('Authorization', authorization)
      .send({
        movieId: 550,
      })
      .expect(409);

    // then: 중복 오류 및 데이터 개수 확인
    expect(response.body.code).toBe('FAVORITE409_1');

    expect(await favoriteRepository.count()).toBe(1);
  });

  // 테스트 4. 즐겨찾기 여부 조회
  it('즐겨찾기하지 않은 영화의 상태를 조회하면 false를 반환한다', async () => {
    const response = await request(app.getHttpServer())
      .get('/favorites/550')
      .set('Authorization', authorization)
      .expect(200);

    expect(response.body.code).toBe('COMMON200');

    expect(response.body.result.isFavorite).toBe(false);
  });
});