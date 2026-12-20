
"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import {
  createFavorite,
  deleteFavorite,
  getFavorite,
} from "../services/favorites";
import { useAuthStore } from "../stores/auth-store";
import { cn } from "../utils/cn";

interface BookmarkButtonProps {
  movieId: number;
  movieTitle: string;
  className?: string;
}

export function BookmarkButton({
  movieId,
  movieTitle,
  className,
}: BookmarkButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const accessToken = useAuthStore(
    (state) => state.accessToken,
  );

  const favoriteQuery = useQuery({
    queryKey: ["favorites", movieId],
    queryFn: () => getFavorite(movieId),
    enabled: Boolean(accessToken),
    retry: 1,
  });

  const favoriteMutation = useMutation({
    mutationFn: async (isFavorite: boolean) => {
      if (isFavorite) {
        await deleteFavorite(movieId);
      } else {
        await createFavorite(movieId);
      }
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["favorites"],
      });
    },

    onError: (error) => {
      console.error("즐겨찾기 변경 실패:", error);
      alert("즐겨찾기 변경에 실패했습니다.");
    },
  });

  const isFavorite = favoriteQuery.data ?? false;
  const isPending = favoriteMutation.isPending;

  const handleClick = () => {
    if (!accessToken) {
      alert("로그인이 필요한 기능입니다.");
      router.push("/login");
      return;
    }

    if (isPending) {
      return;
    }

    if (favoriteQuery.isPending || favoriteQuery.isError) {
      void favoriteQuery.refetch();
      return;
    }

    favoriteMutation.mutate(isFavorite);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      title={
        favoriteQuery.isError
          ? "즐겨찾기 조회 다시 시도"
          : isFavorite
            ? "즐겨찾기 해제"
            : "즐겨찾기 등록"
      }
      aria-label={`${movieTitle} ${
        isFavorite ? "즐겨찾기 해제" : "즐겨찾기 등록"
      }`}
      aria-pressed={isFavorite}
      className={cn(
        "flex h-9 w-9 cursor-pointer items-center justify-center border-0 bg-transparent p-0",
        isFavorite ? "opacity-100" : "opacity-80",
        isPending && "cursor-wait opacity-50",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={
          isFavorite
            ? "/icons/bookmark.svg"
            : "/icons/bookmark-outline.svg"
        }
        alt=""
        className="h-9 w-9"
      />
    </button>
  );
}
