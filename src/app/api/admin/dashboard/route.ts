import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiResponse } from "@/types";

// 获取仪表盘数据（后台）
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const [articleCount, categoryCount, userCount, totalViews] =
      await Promise.all([
        prisma.article.count(),
        prisma.category.count(),
        prisma.user.count(),
        prisma.article.aggregate({
          _sum: { viewCount: true },
        }),
      ]);

    const recentArticles = await prisma.article.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        author: { select: { username: true } },
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        stats: {
          articleCount,
          categoryCount,
          userCount,
          totalViews: totalViews._sum.viewCount || 0,
        },
        recentArticles,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "获取数据失败" },
      { status: 500 }
    );
  }
}
