
"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { BookmarkButton } from "../../components/bookmark-button";
import { getMovieDetail } from "../../services/movies/get-movie-detail";
import {
  getTmdbPosterUrl,
  getTmdbBackdropUrl,
} from "../../utils/movies/tmdb-image";
import { getMovieDetailErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import { RatingSection } from "../../components/rating-section";

export function MovieDetailPage() {
  const params = useParams<{ movieId: string }>();

  const movieId = Number(params.movieId);

  const isValidMovieId =
    Number.isInteger(movieId) && movieId > 0;

  const movieDetailQuery = useQuery({
    queryKey: ["movies", "detail", movieId],
    queryFn: () => getMovieDetail(movieId),
    enabled: isValidMovieId,
    staleTime: 30 * 1000,
  });

  if (!isValidMovieId) {
    return (
      <main className="mx-auto w-full max-w-[1200px] px-5 py-16">
        <p className="text-[20px] font-semibold">
          올바르지 않은 영화 번호예요.
        </p>
      </main>
    );
  }

  if (movieDetailQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-[1200px] px-5 py-16">
        <p>영화 정보를 불러오는 중이에요.</p>
      </main>
    );
  }

  if (movieDetailQuery.isError) {
    return (
      <main className="mx-auto w-full max-w-[1200px] px-5 py-16">
        <p className="text-[20px] font-semibold">
          {getMovieDetailErrorMessage(movieDetailQuery.error)}
        </p>
      </main>
    );
  }

  const movie = movieDetailQuery.data;

  const posterUrl = getTmdbPosterUrl(movie.poster_path);
  const backdropUrl = getTmdbBackdropUrl(movie.backdrop_path);

  const genres = movie.genres
    .map((genre) => genre.name)
    .join(", ");

  const runtime =
    movie.runtime === null
      ? "상영 시간 정보가 없어요."
      : `${Math.floor(movie.runtime / 60)}시간 ${movie.runtime % 60}분`;

  return (
    <main>
      {/* 배경 이미지 */}
      <section className="relative overflow-hidden bg-black">
        {backdropUrl ? (
          <Image
            src={backdropUrl}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-40"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-700 text-gray-400">
            이미지 없음
          </div>
        )}

        <div className="absolute inset-0 bg-black/50" />

        {/* 영화 정보 */}
        <div className="relative mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-5 py-12 text-white md:flex-row md:items-end md:py-20">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={`${movie.title} 포스터`}
              width={260}
              height={390}
              sizes="(max-width: 768px) 200px, 260px"
              className="h-auto w-[200px] shrink-0 rounded-[10px] object-cover shadow-lg md:w-[260px]"
            />
          ) : (
            <div className="flex aspect-[3/4] w-[200px] shrink-0 items-center justify-center rounded-[10px] bg-gray-600 text-gray-300 md:w-[260px]">
              이미지 없음
            </div>
          )}

          <div className="flex flex-col">
            <Link
              href="/"
              className="mb-6 w-fit text-[14px] text-gray-200 hover:text-white"
            >
              ← 영화 목록
            </Link>

            <div className="flex items-center gap-3">
              <h1 className="text-[32px] font-bold md:text-[40px]">
                {movie.title}
              </h1>

              <BookmarkButton
                movieId={movie.id}
                movieTitle={movie.title}
              />
            </div>

            <p className="mt-2 text-[16px] text-gray-300">
              {movie.original_title}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2 text-[14px] text-gray-200">
              <span>{movie.release_date}</span>
              <span>·</span>
              <span>{genres}</span>
              <span>·</span>
              <span>{runtime}</span>
            </div>

            {movie.tagline && (
              <h2 className="mt-8 text-[22px] font-bold">
                {movie.tagline}
              </h2>
            )}

            <p className="mt-4 max-w-[700px] text-[16px] leading-7 text-gray-200">
              {movie.overview}
            </p>
          </div>
        </div>
      </section>

      {/* 평점 등록 및 수정 */}
      <RatingSection movieId={movie.id} />
    </main>
  );
}
