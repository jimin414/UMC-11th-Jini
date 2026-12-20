
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMe } from "../services/members/update-me";
import type { MemberInfo } from "../services/members/me";

export function useUpdateMeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMe,

    onSuccess: (response) => {
      queryClient.setQueryData<MemberInfo>(
        ["members", "me"],
        response.result,
      );

      alert("내 정보 수정에 성공했어요.");
    },

    onError: (error) => {
      console.error("내 정보 수정 오류:", error);
      alert("내 정보 수정에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
