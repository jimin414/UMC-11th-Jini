import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateRatingDto {
  @ApiProperty({
    description: 'TMDB 영화 ID',
    example: 550,
    minimum: 1,
    type: 'integer',
  })
  @IsInt()
  @Min(1)
  movieId!: number;

  @ApiProperty({
    description: '영화 평점 (1~5점 사이의 정수)',
    example: 5,
    minimum: 1,
    maximum: 5,
    type: 'integer',
  })
  @IsInt()
  @Min(1)
  @Max(5)
  score!: number;

  @ApiPropertyOptional({
    description: '영화 감상평',
    example: '재미있게 본 영화입니다.',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  comment?: string;
}