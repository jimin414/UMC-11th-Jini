
import { Suspense } from "react";
import { SearchPage } from "../../screens/movies/search-page";

export default function SearchRoute() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-[1200px] px-5 py-12">
          <p>검색 페이지를 불러오는 중이에요.</p>
        </main>
      }
    >
      <SearchPage />
    </Suspense>
  );
}