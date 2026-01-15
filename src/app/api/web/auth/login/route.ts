import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { signToken, setTokenCookie } from "@/lib/auth";
import { ApiResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // 验证必填字段
    if (!email || !password) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "请填写邮箱和密码" },
        { status: 400 }
      );
    }

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "邮箱或密码错误" },
        { status: 401 }
      );
    }

    // 检查用户状态
    if (user.status === "DISABLED") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "账号已被禁用" },
        { status: 403 }
      );
    }

    // 验证密码
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "邮箱或密码错误" },
        { status: 401 }
      );
    }

    // 生成 token 并设置 cookie
    const payload = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };
    const token = await signToken(payload);
    await setTokenCookie(token);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: payload,
      message: "登录成功",
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "登录失败，请稍后重试" },
      { status: 500 }
    );
  }
}
