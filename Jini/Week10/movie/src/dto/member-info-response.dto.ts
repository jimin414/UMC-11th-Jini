import { ApiProperty } from '@nestjs/swagger';
import { Member } from '../entity/member.entity';

export class MemberInfoResponseDto {
  @ApiProperty({
    description: '회원 ID',
    example: 1,
  })
  memberId: number;

  @ApiProperty({
    description: '회원 이메일',
    example: 'week09@umc.com',
  })
  email: string;

  @ApiProperty({
    description: '회원 닉네임',
    example: '영화구주차',
  })
  nickname: string;

  @ApiProperty({
    description: '회원가입 일시',
    example: '2026-11-24T00:00:00.000Z',
  })
  createdAt: Date;

  static from(member: Member): MemberInfoResponseDto {
    return {
      memberId: Number(member.memberId),
      email: member.email,
      nickname: member.nickname,
      createdAt: member.createdAt,
    };
  }
}