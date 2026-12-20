
"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { getMe } from "../services/members/me";
import { getFavorites } from "../services/favorites";
import { FavoriteMovieCard } from "../components/movies/favorite-movie-card";
import { useAuthStore } from "../stores/auth-store";

export function MyPage() {
  const accessToken = useAuthStore(
    (state) => state.accessToken,
  );

  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    queryFn: getFavorites,
    enabled: Boolean(accessToken),
    retry: false,
  });

  if (!accessToken) {
    return <main className="p-6">로그인이 필요합니다.</main>;
  }

  if (meQuery.isPending) {
    return <main className="p-6">내 정보를 불러오는 중...</main>;
  }

  if (meQuery.isError) {
    return (
      <main className="p-6">
        내 정보를 불러오지 못했습니다.
      </main>
    );
  }

  const favorites = favoritesQuery.data ?? [];

  return (
    <main className="mx-auto w-full max-w-[1280px] p-6">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">내 정보</h1>

        <Link
          href="/my/edit"
          className="rounded-lg bg-indigo-500 px-5 py-3 font-bold text-white"
        >
          정보 수정
        </Link>
      </div>

      <section className="border-y border-gray-200 py-6">
        <h2 className="mb-6 text-lg font-semibold">
          기본 정보
        </h2>

        <div className="flex items-center gap-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-200">
            <span className="text-3xl">👤</span>
          </div>

          <div>
            <p className="text-sm text-gray-400">닉네임</p>
            <p className="font-semibold">
              {meQuery.data.nickname}
            </p>
          </div>

          <div className="ml-12">
            <p className="text-sm text-gray-400">이메일</p>
            <p className="font-semibold">
              {meQuery.data.email}
            </p>
          </div>
        </div>
      </section>

      <section className="py-8">
        <h2 className="mb-5 text-lg font-semibold">
          내 즐겨찾기
        </h2>

        {favoritesQuery.isPending ? (
          <p className="text-gray-500">
            즐겨찾기 목록을 불러오는 중...
          </p>
        ) : favoritesQuery.isError ? (
          <p className="text-red-500">
            즐겨찾기 목록을 불러오지 못했습니다.
          </p>
        ) : favorites.length === 0 ? (
          <p className="py-10 text-center text-gray-400">
            아직 즐겨찾기한 영화가 없습니다.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {favorites.map((favorite) => (
              <FavoriteMovieCard
                key={favorite.favoriteId}
                movieId={Number(favorite.movieId)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
