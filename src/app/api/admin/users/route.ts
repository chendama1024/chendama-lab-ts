import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiResponse } from "@/types";

// 获取用户列表（后台）
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        phone: true,
        username: true,
        role: true,
        status: true,
        createdAt: true,
        _count: { select: { articles: true } },
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "获取用户列表失败" },
      { status: 500 }
    );
  }
}
