
import { useState } from "react";

const DEFAULT_MEMBER = {
  email: "week7@example.com",
  nickname: "umcuser",
};

export function MyPage() {
  const [member, setMember] = useState(DEFAULT_MEMBER);
  const [editForm, setEditForm] = useState(DEFAULT_MEMBER);
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = () => {
    setEditForm(member);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditForm(member);
    setIsEditing(false);
  };

  const handleSave = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editForm.email.trim() || !editForm.nickname.trim()) {
      alert("이메일과 닉네임을 입력해 주세요.");
      return;
    }

    setMember({
      email: editForm.email.trim(),
      nickname: editForm.nickname.trim(),
    });

    setIsEditing(false);
    alert("정보가 수정되었습니다.");
  };

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-2xl font-bold">내 정보</h1>

      {!isEditing ? (
        <div className="space-y-5">
          <div>
            <p className="mb-1 text-sm text-gray-500">
              이메일
            </p>
            <p className="rounded border p-3">
              {member.email}
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-gray-500">
              닉네임
            </p>
            <p className="rounded border p-3">
              {member.nickname}
            </p>
          </div>

          <button
            type="button"
            onClick={handleEdit}
            className="w-full rounded bg-blue-600 p-3 text-white"
          >
            내 정보 수정
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-1 block">
              이메일
            </label>

            <input
              id="email"
              type="email"
              value={editForm.email}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  email: e.target.value,
                }))
              }
              className="w-full rounded border p-3"
              required
            />
          </div>

          <div>
            <label htmlFor="nickname" className="mb-1 block">
              닉네임
            </label>

            <input
              id="nickname"
              value={editForm.nickname}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  nickname: e.target.value,
                }))
              }
              className="w-full rounded border p-3"
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="w-1/2 rounded border p-3"
            >
              취소
            </button>

            <button
              type="submit"
              className="w-1/2 rounded bg-blue-600 p-3 text-white"
            >
              저장하기
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
