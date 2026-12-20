
"use client";

import { useState, useSyncExternalStore } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { getMe } from "../services/members/me";
import {
  getMemberRatings,
  createRating,
  updateRating,
  deleteRating,
} from "../services/ratings";
import { useAuthStore } from "../stores/auth-store";

interface RatingSectionProps {
  movieId: number;
}

// 서버와 브라우저의 초기 렌더링을 일치시키기 위한 처리
const subscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function RatingSection({ movieId }: RatingSectionProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isClient = useIsClient();

  const accessToken = useAuthStore(
    (state) => state.accessToken,
  );

  const isLoggedIn = Boolean(accessToken);

  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // 로그인한 회원 정보 조회
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: isClient && isLoggedIn,
    retry: 1,
  });

  const memberId = meQuery.data?.memberId;

  const hasMemberId =
    typeof memberId === "number" &&
    Number.isFinite(memberId);

  // 회원 ID가 확인된 경우에만 평점 목록 조회
  const ratingsQuery = useQuery({
    queryKey: ["ratings", "member", memberId],
    queryFn: () => getMemberRatings(memberId!),
    enabled: isClient && isLoggedIn && hasMemberId,
    retry: 1,
  });

  const myRating = ratingsQuery.data?.find(
    (rating) => rating.movieId === movieId,
  );

  // 평점 등록 및 수정
  const ratingMutation = useMutation({
    mutationFn: async () => {
      const trimmedComment = comment.trim();

      if (myRating) {
        await updateRating(myRating.ratingId, {
          score,
          ...(trimmedComment
            ? { comment: trimmedComment }
            : {}),
        });
      } else {
        await createRating({
          movieId,
          score,
          ...(trimmedComment
            ? { comment: trimmedComment }
            : {}),
        });
      }
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["ratings", "member", memberId],
      });

      setIsEditing(false);
      alert("평점이 저장되었습니다.");
    },

    onError: (error) => {
      console.error("평점 저장 실패:", error);
      alert("평점 저장에 실패했습니다.");
    },
  });

  // 평점 삭제
  const deleteMutation = useMutation({
    mutationFn: () => deleteRating(myRating!.ratingId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["ratings", "member", memberId],
      });

      setScore(5);
      setComment("");
      setIsEditing(false);
      alert("평점이 삭제되었습니다.");
    },

    onError: (error) => {
      console.error("평점 삭제 실패:", error);
      alert("평점 삭제에 실패했습니다.");
    },
  });

  const handleSubmit = () => {
    if (!isLoggedIn) {
      alert("로그인이 필요한 기능입니다.");
      router.push("/login");
      return;
    }

    if (comment.trim().length > 500) {
      alert("감상평은 500자 이하로 입력해 주세요.");
      return;
    }

    ratingMutation.mutate();
  };

  const handleDelete = () => {
    if (!myRating) return;

    if (window.confirm("정말 평점을 삭제하시겠습니까?")) {
      deleteMutation.mutate();
    }
  };

  // 실제 조회 중인 요청만 로딩 상태로 처리
  const isLoading =
    meQuery.isPending ||
    (hasMemberId && ratingsQuery.isPending);

  const isBusy =
    ratingMutation.isPending || deleteMutation.isPending;

  return (
    <section className="mx-auto w-full max-w-[1200px] px-5 py-12">
      <h2 className="mb-2 text-[26px] font-bold">
        내 영화 평점
      </h2>

      <p className="mb-6 text-gray-500">
        이 영화에 대한 평점과 감상평을 남겨보세요.
      </p>

      {!isClient ? (
        <p>내 평점을 불러오는 중이에요.</p>
      ) : !isLoggedIn ? (
        <div className="rounded-xl border border-gray-200 p-6">
          <p className="mb-4">
            평점을 등록하려면 로그인이 필요해요.
          </p>

          <button
            type="button"
            onClick={() => router.push("/login")}
            className="rounded-lg bg-black px-5 py-3 text-white"
          >
            로그인하기
          </button>
        </div>
      ) : meQuery.isError || ratingsQuery.isError ? (
        <div className="rounded-xl border border-gray-200 p-6">
          <p className="mb-3">
            평점 정보를 불러오지 못했어요.
          </p>

          <button
            type="button"
            onClick={() => {
              void meQuery.refetch();

              if (hasMemberId) {
                void ratingsQuery.refetch();
              }
            }}
            className="rounded-lg bg-gray-200 px-4 py-2"
          >
            다시 시도
          </button>
        </div>
      ) : meQuery.isSuccess && !hasMemberId ? (
        <div className="rounded-xl border border-gray-200 p-6">
          <p className="mb-3">
            회원 ID를 확인하지 못했어요.
          </p>
          <p className="text-sm text-gray-500">
            회원 정보 API 응답에 memberId가 있는지 확인이 필요해요.
          </p>
        </div>
      ) : isLoading ? (
        <p>내 평점을 불러오는 중이에요.</p>
      ) : (
        <div className="rounded-xl border border-gray-200 p-6">
          {myRating && !isEditing ? (
            <>
              <p className="mb-3 font-semibold">
                내가 등록한 평점
              </p>

              <div className="mb-4 text-[28px] text-yellow-500">
                {"★".repeat(myRating.score)}
                {"☆".repeat(5 - myRating.score)}
              </div>

              <p className="mb-6 whitespace-pre-wrap">
                {myRating.comment ||
                  "작성한 감상평이 없어요."}
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setScore(myRating.score);
                    setComment(myRating.comment ?? "");
                    setIsEditing(true);
                  }}
                  disabled={isBusy}
                  className="rounded-lg bg-black px-5 py-2 text-white"
                >
                  수정
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isBusy}
                  className="rounded-lg border border-red-400 px-5 py-2 text-red-500"
                >
                  {deleteMutation.isPending
                    ? "삭제 중..."
                    : "삭제"}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mb-3 font-semibold">
                {myRating ? "평점 수정" : "평점 등록"}
              </p>

              <div className="mb-5 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setScore(value)}
                    disabled={isBusy}
                    aria-label={`${value}점`}
                    aria-pressed={score === value}
                    className={`text-[32px] ${
                      value <= score
                        ? "text-yellow-500"
                        : "text-gray-300"
                    }`}
                  >
                    ★
                  </button>
                ))}

                <span className="ml-2 text-gray-500">
                  {score} / 5점
                </span>
              </div>

              <textarea
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value)
                }
                placeholder="영화 감상평을 입력해 주세요."
                maxLength={500}
                rows={4}
                disabled={isBusy}
                className="mb-2 w-full resize-none rounded-lg border border-gray-300 p-3 outline-none focus:border-black"
              />

              <p className="mb-5 text-right text-sm text-gray-400">
                {comment.length} / 500자
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isBusy}
                  className="rounded-lg bg-black px-5 py-2 text-white disabled:opacity-50"
                >
                  {ratingMutation.isPending
                    ? "저장 중..."
                    : myRating
                      ? "수정 완료"
                      : "평점 등록"}
                </button>

                {myRating && (
                  <button
                    type="button"
                    onClick={() => {
                      setScore(myRating.score);
                      setComment(myRating.comment ?? "");
                      setIsEditing(false);
                    }}
                    disabled={isBusy}
                    className="rounded-lg border border-gray-300 px-5 py-2"
                  >
                    취소
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
