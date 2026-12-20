
import { Suspense } from "react";
import { MovieDetailPage } from "../../../screens/movies/movie-detail-page";

export default function MoviePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-[1200px] px-5 py-16">
          <p>영화 상세 페이지를 불러오는 중이에요.</p>
        </main>
      }
    >
      <MovieDetailPage />
    </Suspense>
  );
}
