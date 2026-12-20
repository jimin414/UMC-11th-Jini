
import { apiClient } from "../api-client";
import { authApi } from "../auth-api";

export interface Rating {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRatingRequest {
  movieId: number;
  score: number;
  comment?: string;
}

export interface UpdateRatingRequest {
  score?: number;
  comment?: string;
}

interface ApiResponse<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
}

export async function getMemberRatings(
  memberId: number,
): Promise<Rating[]> {
  return apiClient
    .get(`members/${memberId}/ratings`)
    .json<Rating[]>();
}

export async function createRating(
  data: CreateRatingRequest,
): Promise<void> {
  await authApi
    .post("ratings", { json: data })
    .json<ApiResponse<unknown>>();
}

export async function updateRating(
  ratingId: number,
  data: UpdateRatingRequest,
): Promise<void> {
  await authApi
    .patch(`ratings/${ratingId}`, { json: data })
    .json<ApiResponse<unknown>>();
}

export async function deleteRating(
  ratingId: number,
): Promise<void> {
  await authApi
    .delete(`ratings/${ratingId}`)
    .json<ApiResponse<null>>();
}
