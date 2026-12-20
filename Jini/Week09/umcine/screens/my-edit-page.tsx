
"use client";

import {
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { getMe } from "../services/members/me";
import { useUpdateMeMutation } from "../hooks/use-update-me-mutation";

// 서버와 브라우저의 첫 렌더링 결과를 일치시키기 위한 함수
const subscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function MyEditPage() {
  const isClient = useIsClient();

  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: isClient,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const updateMeMutation = useUpdateMeMutation();
  const [nicknameInput, setNicknameInput] = useState("");

  const nickname = nicknameInput.trim();

  const canSubmit =
    nickname.length >= 2 &&
    nickname.length <= 12 &&
    nickname !== meQuery.data?.nickname;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit || updateMeMutation.isPending) return;

    updateMeMutation.mutate(
      { nickname },
      {
        onSuccess: () => {
          setNicknameInput("");
        },
      },
    );
  };

  // 서버와 클라이언트의 최초 HTML을 동일하게 유지
  if (!isClient || meQuery.isPending) {
    return (
      <main className="p-6">
        내 정보를 불러오는 중...
      </main>
    );
  }

  if (meQuery.isError) {
    return (
      <main className="p-6">
        내 정보를 불러오지 못했습니다.
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="mb-6 text-2xl font-bold">
        내 정보 수정
      </h1>

      <div className="mb-6 rounded-lg border p-5">
        <p className="mb-2 text-sm text-gray-500">
          현재 닉네임
        </p>
        <p className="font-semibold">
          {meQuery.data.nickname}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border p-5"
      >
        <div>
          <label
            htmlFor="nickname"
            className="mb-2 block font-medium"
          >
            새로운 닉네임
          </label>

          <input
            id="nickname"
            type="text"
            value={nicknameInput}
            onChange={(event) =>
              setNicknameInput(event.target.value)
            }
            disabled={updateMeMutation.isPending}
            placeholder={meQuery.data.nickname}
            className="w-full rounded border p-3"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit || updateMeMutation.isPending}
          className="w-full rounded bg-indigo-500 p-3 font-bold text-white disabled:opacity-40"
        >
          {updateMeMutation.isPending ? "저장 중..." : "저장"}
        </button>
      </form>

      <Link
        href="/my"
        className="mt-5 inline-block text-blue-600 underline"
      >
        마이페이지로 돌아가기
      </Link>
    </main>
  );
}
