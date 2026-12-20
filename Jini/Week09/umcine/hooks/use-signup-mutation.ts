
import { useMutation } from "@tanstack/react-query";
import { signup } from "../services/members/signup";

export function useSignupMutation() {
  return useMutation({
    mutationFn: signup,

    onSuccess: () => {
      alert("회원가입이 완료되었어요.");
    },

    onError: (error) => {
      console.error("회원가입 오류:", error);
      alert("회원가입에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
