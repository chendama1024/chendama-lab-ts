import { NextResponse } from "next/server";
import { removeTokenCookie } from "@/lib/auth";
import { ApiResponse } from "@/types";

export async function POST() {
  try {
    await removeTokenCookie();

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "退出成功",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "退出失败" },
      { status: 500 }
    );
  }
}
