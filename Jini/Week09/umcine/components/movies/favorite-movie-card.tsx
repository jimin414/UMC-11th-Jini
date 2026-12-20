
"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";

import { getMovieDetail } from "../../services/movies/get-movie-detail";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { BookmarkButton } from "../bookmark-button";

interface FavoriteMovieCardProps {
  movieId: number;
}

export function FavoriteMovieCard({
  movieId,
}: FavoriteMovieCardProps) {
  const movieQuery = useQuery({
    queryKey: ["movies", "detail", movieId],
    queryFn: () => getMovieDetail(movieId),
    staleTime: 5 * 60 * 1000,
  });

  if (movieQuery.isPending) {
    return (
      <div className="aspect-[3/3.45] animate-pulse rounded-lg bg-gray-200" />
    );
  }

  if (movieQuery.isError) {
    return (
      <div className="rounded-lg border p-4 text-sm text-red-500">
        영화 정보를 불러오지 못했습니다.
      </div>
    );
  }

  const movie = movieQuery.data;
  const posterUrl = getTmdbPosterUrl(movie.poster_path);

  return (
    <article className="overflow-hidden rounded-[10px] bg-white">
      <div className="relative aspect-[3/3.45] w-full overflow-hidden rounded-[8px] bg-gray-200">
        <Link
          href={`/movies/${movie.id}`}
          className="relative block h-full w-full"
        >
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={`${movie.title} 포스터`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-500">
              이미지 없음
            </div>
          )}
        </Link>

        <BookmarkButton
          movieId={movie.id}
          movieTitle={movie.title}
          className="absolute top-[10px] right-[10px]"
        />
      </div>

      <Link href={`/movies/${movie.id}`}>
        <h3 className="mt-2 mb-1 truncate text-sm font-bold">
          {movie.title}
        </h3>
      </Link>

      <p className="text-xs text-gray-400">
        {movie.release_date}
      </p>
    </article>
  );
}
