
"use client";

import { useState, type FormEvent } from "react";

import { checkEmailDuplicate } from "../../services/members/check-email-duplicate";
import { checkNicknameDuplicate } from "../../services/members/check-nickname-duplicate";
import { useSignupMutation } from "../../hooks/use-signup-mutation";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/;

const DEFAULT_FORM = {
  email: "",
  nickname: "",
  password: "",
  passwordConfirm: "",
};

const DEFAULT_DUPLICATE_CHECK = {
  email: {
    isChecking: false,
    isAvailable: false,
  },
  nickname: {
    isChecking: false,
    isAvailable: false,
  },
};

type FormKey = keyof typeof DEFAULT_FORM;
type DuplicateKey = "email" | "nickname";

export function SignupPage() {
  const [form, setForm] = useState(DEFAULT_FORM);

  const [duplicateCheck, setDuplicateCheck] = useState(
    DEFAULT_DUPLICATE_CHECK,
  );

  const signupMutation = useSignupMutation();

  // 입력값 유효성 검사
  const isEmailValid = EMAIL_REGEX.test(form.email.trim());

  const isNicknameValid =
    form.nickname.trim().length >= 2 &&
    form.nickname.trim().length <= 12;

  const isPasswordValid = PASSWORD_REGEX.test(form.password);

  const isPasswordConfirmValid =
    form.passwordConfirm.length > 0 &&
    form.password === form.passwordConfirm;

  const isFormValid =
    isEmailValid &&
    isNicknameValid &&
    isPasswordValid &&
    isPasswordConfirmValid;

  // 모든 조건을 만족해야 가입 가능
  const canSubmit =
    isFormValid &&
    duplicateCheck.email.isAvailable &&
    duplicateCheck.nickname.isAvailable;

  // 입력값 변경
  const handleChangeField = (key: FormKey, value: string) => {
    if (key === "email" || key === "nickname") {
      if (duplicateCheck[key].isChecking) return;

      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: {
          isChecking: false,
          isAvailable: false,
        },
      }));
    }

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // 이메일 및 닉네임 중복 확인
  const handleCheckDuplicate = async (key: DuplicateKey) => {
    const isValid =
      key === "email" ? isEmailValid : isNicknameValid;

    if (!isValid || duplicateCheck[key].isChecking) return;

    const label = key === "email" ? "이메일" : "닉네임";

    setDuplicateCheck((prev) => ({
      ...prev,
      [key]: {
        isChecking: true,
        isAvailable: false,
      },
    }));

    try {
      const response =
        key === "email"
          ? await checkEmailDuplicate(form.email.trim())
          : await checkNicknameDuplicate(form.nickname.trim());

      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: {
          isChecking: false,
          isAvailable: response.available,
        },
      }));

      alert(
        response.available
          ? `사용할 수 있는 ${label}입니다.`
          : `이미 사용 중인 ${label}입니다.`,
      );
    } catch (error) {
      console.error("중복 확인 오류:", error);

      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: {
          isChecking: false,
          isAvailable: false,
        },
      }));

      alert("중복 확인에 실패했습니다. 다시 시도해 주세요.");
    }
  };

  // 회원가입 API 요청
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit || signupMutation.isPending) return;

    signupMutation.mutate(
      {
        email: form.email.trim(),
        nickname: form.nickname.trim(),
        password: form.password,
      },
      {
        onSuccess: () => {
          setForm(DEFAULT_FORM);
          setDuplicateCheck(DEFAULT_DUPLICATE_CHECK);
        },
      },
    );
  };

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-2xl font-bold">회원가입</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
      >
        {/* 이메일 */}
        <div>
          <label htmlFor="email" className="mb-1 block">
            이메일
          </label>

          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) =>
              handleChangeField("email", e.target.value)
            }
            disabled={
              duplicateCheck.email.isChecking ||
              signupMutation.isPending
            }
            placeholder="example@email.com"
            className="w-full rounded border p-3"
          />

          {form.email.length > 0 && !isEmailValid && (
            <p className="mt-1 text-sm text-red-500">
              올바른 이메일 형식을 입력해 주세요.
            </p>
          )}

          <button
            type="button"
            disabled={
              !isEmailValid ||
              duplicateCheck.email.isChecking ||
              signupMutation.isPending
            }
            onClick={() => handleCheckDuplicate("email")}
            className="mt-2 rounded bg-gray-700 px-4 py-2 text-white disabled:opacity-40"
          >
            {duplicateCheck.email.isChecking
              ? "확인 중..."
              : "이메일 중복 확인"}
          </button>

          {duplicateCheck.email.isAvailable && (
            <p className="mt-1 text-sm text-green-600">
              사용 가능한 이메일입니다.
            </p>
          )}
        </div>

        {/* 닉네임 */}
        <div>
          <label htmlFor="nickname" className="mb-1 block">
            닉네임
          </label>

          <input
            id="nickname"
            type="text"
            value={form.nickname}
            onChange={(e) =>
              handleChangeField("nickname", e.target.value)
            }
            disabled={
              duplicateCheck.nickname.isChecking ||
              signupMutation.isPending
            }
            placeholder="2~12자"
            className="w-full rounded border p-3"
          />

          {form.nickname.length > 0 && !isNicknameValid && (
            <p className="mt-1 text-sm text-red-500">
              닉네임은 2~12자로 입력해 주세요.
            </p>
          )}

          <button
            type="button"
            disabled={
              !isNicknameValid ||
              duplicateCheck.nickname.isChecking ||
              signupMutation.isPending
            }
            onClick={() => handleCheckDuplicate("nickname")}
            className="mt-2 rounded bg-gray-700 px-4 py-2 text-white disabled:opacity-40"
          >
            {duplicateCheck.nickname.isChecking
              ? "확인 중..."
              : "닉네임 중복 확인"}
          </button>

          {duplicateCheck.nickname.isAvailable && (
            <p className="mt-1 text-sm text-green-600">
              사용 가능한 닉네임입니다.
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
            value={form.password}
            onChange={(e) =>
              handleChangeField("password", e.target.value)
            }
            disabled={signupMutation.isPending}
            placeholder="대소문자, 숫자, 특수문자 포함 8자 이상"
            className="w-full rounded border p-3"
          />

          {form.password.length > 0 && !isPasswordValid && (
            <p className="mt-1 text-sm text-red-500">
              대소문자, 숫자, 특수문자를 포함해
              8자 이상 입력해 주세요.
            </p>
          )}
        </div>

        {/* 비밀번호 확인 */}
        <div>
          <label
            htmlFor="passwordConfirm"
            className="mb-1 block"
          >
            비밀번호 확인
          </label>

          <input
            id="passwordConfirm"
            type="password"
            value={form.passwordConfirm}
            onChange={(e) =>
              handleChangeField(
                "passwordConfirm",
                e.target.value,
              )
            }
            disabled={signupMutation.isPending}
            placeholder="비밀번호를 다시 입력"
            className="w-full rounded border p-3"
          />

          {form.passwordConfirm.length > 0 &&
            !isPasswordConfirmValid && (
              <p className="mt-1 text-sm text-red-500">
                비밀번호가 일치하지 않습니다.
              </p>
            )}
        </div>

        {/* 가입하기 버튼 */}
        <button
          type="submit"
          disabled={!canSubmit || signupMutation.isPending}
          className="w-full rounded bg-blue-600 p-3 text-white disabled:opacity-40"
        >
          {signupMutation.isPending ? "가입 중..." : "가입하기"}
        </button>
      </form>
    </main>
  );
}
