
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useLoginMutation } from "../../hooks/use-login-mutation";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useLoginMutation();

  const canSubmit =
    EMAIL_REGEX.test(email.trim()) && password.length > 0;

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit || loginMutation.isPending) return;

    loginMutation.mutate({
      email: email.trim(),
      password: password,
    });
  };

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-2xl font-bold">로그인</h1>

      <form onSubmit={handleLogin} className="space-y-5">
        {/* 이메일 */}
        <div>
          <label htmlFor="email" className="mb-1 block">
            이메일
          </label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loginMutation.isPending}
            placeholder="이메일을 입력하세요"
            className="w-full rounded border p-3"
            required
          />

          {email.length > 0 &&
            !EMAIL_REGEX.test(email.trim()) && (
              <p className="mt-1 text-sm text-red-500">
                올바른 이메일 형식을 입력해 주세요.
              </p>
            )}
        </div>

        {/* 비밀번호 */}
        <div>
          <label htmlFor="password" className="mb-1 block">
            비밀번호
          </label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loginMutation.isPending}
            placeholder="비밀번호를 입력하세요"
            className="w-full rounded border p-3"
            required
          />
        </div>

        {/* 로그인 버튼 */}
        <button
          type="submit"
          disabled={!canSubmit || loginMutation.isPending}
          className="w-full rounded bg-blue-600 p-3 text-white disabled:opacity-40"
        >
          {loginMutation.isPending ? "로그인 중..." : "로그인"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm">
        아직 계정이 없나요?{" "}
        <Link
          href="/signup"
          className="text-blue-600 underline"
        >
          회원가입
        </Link>
      </p>
    </main>
  );
}
