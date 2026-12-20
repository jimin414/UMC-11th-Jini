
import { authApi } from "../auth-api";

export interface Favorite {
  favoriteId: string;
  movieId: string;
  createdAt: string;
}

interface ApiResponse<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
}

export async function getFavorites(): Promise<Favorite[]> {
  const response = await authApi
    .get("favorites")
    .json<ApiResponse<Favorite[]>>();

  return response.result;
}

export async function getFavorite(
  movieId: number,
): Promise<boolean> {
  const response = await authApi
    .get(`favorites/${movieId}`)
    .json<ApiResponse<{
      movieId: string;
      isFavorite: boolean;
    }>>();

  return response.result.isFavorite;
}

export async function createFavorite(
  movieId: number,
): Promise<Favorite> {
  const response = await authApi
    .post("favorites", {
      json: { movieId },
    })
    .json<ApiResponse<Favorite>>();

  return response.result;
}

export async function deleteFavorite(
  movieId: number,
): Promise<void> {
  await authApi.delete(`favorites/${movieId}`);
}
