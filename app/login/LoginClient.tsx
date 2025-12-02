"use client";

import { signIn, useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export default function LoginClient() {
  const searchParams = useSearchParams();
  const { status } = useSession();
  const error = searchParams.get("error");

  const handleLogin = () => {
    signIn("digitalid");
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div>กำลังโหลด...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center text-black">เข้าสู่ระบบ (login-web)</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            <p className="font-bold">เกิดข้อผิดพลาด</p>
            <p className="text-sm">Error: {error}</p>
          </div>
        )}

        <button
          onClick={handleLogin}
          className="cursor-pointer w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          เข้าสู่ระบบด้วย Digital ID
        </button>

        <p className="mt-4 text-center text-sm text-gray-600">
          คลิกเพื่อเข้าสู่ระบบด้วย DGA Digital ID
        </p>
      </div>
    </div>
  );
}

