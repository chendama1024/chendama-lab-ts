import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/types";

// 获取分类列表（前台公开）
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            articles: {
              where: { status: "PUBLISHED" }, // 只统计已发布文章数量
            },
          },
        },
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "获取分类失败" },
      { status: 500 }
    );
  }
}
