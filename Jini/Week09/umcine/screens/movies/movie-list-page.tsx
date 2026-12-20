
"use client";
import Image from "next/image";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MovieGrid from "../../components/movies/movie-grid";
import Pagination from "../../components/movies/pagination";
import { getMovies } from "../../services/movies/get-movies";

export function MovieListPage() {
  const [page, setPage] = useState(1);

  const moviesQuery = useQuery({
    queryKey: ["movies", "list", { page }],
    queryFn: () => getMovies({ page }),
  });

  const movies = moviesQuery.data?.results ?? [];
  const totalPages = moviesQuery.data?.total_pages ?? 0;

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  return (
    <>
      <main className="mx-auto w-full max-w-[1240px] px-10 pt-7 pb-[100px]">
        <h1 className="mb-6 text-[32px] font-bold">
          영화 목록
        </h1>

        {moviesQuery.isPending ? (
          <p>영화 목록을 불러오는 중이에요.</p>
        ) : moviesQuery.isError ? (
          <p className="text-red-500">
            영화 목록을 불러오지 못했어요.
          </p>
        ) : movies.length === 0 ? (
          <p>조건에 맞는 영화가 없어요.</p>
        ) : (
          <>
            <MovieGrid movies={movies} />
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </main>

      <footer className="flex min-h-14 items-center justify-center gap-2 border-t border-gray-200 bg-white px-10 py-4 text-[11px] text-gray-500">
        <Image
          src="/images/logos/tmdb-logo.svg"
          alt="TMDB"
          width={24}
          height={24}
          className="h-auto w-6"
        />

        <span>
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </span>
      </footer>
    </>
  );
}
