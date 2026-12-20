
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { searchMovies } from "../../services/movies/search-movies";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { BookmarkButton } from "../../components/bookmark-button";

interface SearchFormProps {
  initialQuery: string;
}

function SearchForm({ initialQuery }: SearchFormProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(initialQuery);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextQuery = searchText.trim();

    if (nextQuery) {
      router.push(
        `/search?query=${encodeURIComponent(nextQuery)}`
      );
    } else {
      router.push("/search");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-10 flex w-full max-w-[600px] gap-3"
    >
      <input
        aria-label="검색어"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
        placeholder="영화 제목을 검색해 주세요."
        className="min-w-0 flex-1 rounded-[8px] border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
      />

      <button
        type="submit"
        className="shrink-0 rounded-[8px] bg-indigo-500 px-6 py-3 font-semibold text-white"
      >
        검색
      </button>
    </form>
  );
}

export function SearchPage() {
  const searchParams = useSearchParams();

  const query = searchParams.get("query") ?? "";
  const normalizedQuery = query.trim();

  const searchQuery = useQuery({
    queryKey: ["movies", "search", { query: normalizedQuery }],
    queryFn: () => searchMovies({ query: normalizedQuery }),
    enabled: normalizedQuery.length > 0,
  });

  const movies = searchQuery.data?.results ?? [];

  const errorMessage = searchQuery.isError
    ? "검색 결과를 불러오지 못했어요."
    : null;

  const isLoading = searchQuery.isLoading;

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 py-12">
      <h1 className="mb-8 text-[32px] font-bold">
        영화 검색
      </h1>

      <SearchForm
        key={query}
        initialQuery={query}
      />

      {!normalizedQuery ? (
        <p className="text-gray-500">
          검색어를 입력해 주세요.
        </p>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-[24px] font-bold">
              ‘{query}’ 검색 결과
            </h2>

            {searchQuery.isSuccess && (
              <p className="mt-2 text-gray-500">
                영화 {movies.length}편
              </p>
            )}
          </div>

          {isLoading ? (
            <p className="text-gray-500">
              검색 결과를 불러오는 중이에요.
            </p>
          ) : errorMessage ? (
            <p className="text-red-500">
              {errorMessage}
            </p>
          ) : searchQuery.isSuccess && movies.length === 0 ? (
            <p className="text-gray-500">
              검색 결과가 없어요.
            </p>
          ) : (
            <ul className="space-y-6">
              {movies.map((movie) => {
                const posterUrl = getTmdbPosterUrl(
                  movie.poster_path
                );

                return (
                  <li
                    key={movie.id}
                    className="flex flex-col gap-5 rounded-[12px] border border-gray-200 p-5 sm:flex-row"
                  >
                    <Link
                      href={`/movies/${movie.id}`}
                      className="shrink-0"
                    >
                      {posterUrl ? (
                        <Image
                          src={posterUrl}
                          alt={`${movie.title} 포스터`}
                          width={180}
                          height={270}
                          sizes="(max-width: 640px) 100vw, 180px"
                          className="aspect-[2/3] w-full rounded-[8px] object-cover sm:w-[180px]"
                        />
                      ) : (
                        <div className="flex h-[270px] w-full items-center justify-center rounded-[8px] bg-gray-200 text-sm text-gray-500 sm:w-[180px]">
                          이미지 없음
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col">
                      <div className="mb-3 self-end">
                        <BookmarkButton
                          movieId={movie.id}
                          movieTitle={movie.title}
                        />
                      </div>

                      <Link href={`/movies/${movie.id}`}>
                        <h3 className="text-[20px] font-bold">
                          {movie.title}
                        </h3>
                      </Link>

                      <p className="mt-1 text-[14px] text-gray-500">
                        {movie.original_title}
                      </p>

                      <p className="mt-3 text-[14px] text-gray-500">
                        {movie.release_date}
                      </p>

                      <p className="mt-4 leading-7 text-gray-700">
                        {movie.overview}
                      </p>

                      <Link
                        href={`/movies/${movie.id}`}
                        className="mt-5 w-fit font-semibold text-indigo-600"
                      >
                        상세 보기
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </main>
  );
}