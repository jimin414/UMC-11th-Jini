
import Link from "next/link";

import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { BookmarkButton } from "../bookmark-button";
import type { TmdbMovieListItem } from "../../services/movies/models";

interface MovieCardProps {
  movie: TmdbMovieListItem;
}

export default function MovieCard({
  movie,
}: MovieCardProps) {
  const posterUrl = getTmdbPosterUrl(movie.poster_path);

  return (
    <article className="overflow-hidden rounded-[10px] bg-white">
      <div className="relative aspect-[3/3.45] w-full overflow-hidden rounded-[8px] bg-[#e5e7eb]">
        <Link
          href={`/movies/${movie.id}`}
          className="block h-full w-full"
        >
          {posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="block h-full w-full object-cover"
              src={posterUrl}
              alt={`${movie.title} 포스터`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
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
        <h2 className="my-0 mt-2 mb-1 overflow-hidden text-ellipsis whitespace-nowrap text-[14px] font-bold">
          {movie.title}
        </h2>
      </Link>

      <p className="m-0 text-[12px] text-[#9ca3af]">
        {movie.release_date}
      </p>
    </article>
  );
}
