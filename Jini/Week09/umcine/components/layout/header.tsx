
"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "../../services/members/me";
import { useAuthStore } from "../../stores/auth-store";

export default function Header() {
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

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-[96px] w-full max-w-[1280px] items-center px-5">
        {/* 로고 */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3"
        >
          <Image
            src="/icons/movie.svg"
            alt="UMCine 로고"
            width={32}
            height={32}
          />
          <span className="text-[24px] font-bold text-black">
            UMCine
          </span>
        </Link>

        {/* 상단 메뉴 */}
        <nav className="ml-16 hidden items-center gap-10 md:flex">
          <Link
            href="/"
            className="text-[16px] text-gray-700 hover:text-black"
          >
            영화
          </Link>

          <Link
            href="/search"
            className="text-[16px] text-gray-700 hover:text-black"
          >
            검색
          </Link>

          {accessToken && !meQuery.isError && (
            <Link
              href="/my"
              className="text-[16px] text-gray-700 hover:text-black"
            >
              내 정보
            </Link>
          )}
        </nav>

        {/* 오른쪽 버튼 */}
        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/search"
            aria-label="영화 검색"
            className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-gray-200"
          >
            <Image
              src="/icons/search.svg"
              alt=""
              width={24}
              height={24}
            />
          </Link>

          {!accessToken || meQuery.isError ? (
            <Link
              href="/login"
              className="flex h-12 items-center justify-center rounded-[8px] bg-indigo-500 px-6 text-[18px] font-bold text-white"
            >
              로그인
            </Link>
          ) : meQuery.isPending ? (
            <span className="h-12 w-28 animate-pulse rounded-[8px] bg-gray-200" />
          ) : (
            <Link
              href="/my"
              className="flex h-12 items-center justify-center rounded-[8px] bg-indigo-500 px-6 text-[18px] font-bold text-white"
            >
              마이페이지
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
