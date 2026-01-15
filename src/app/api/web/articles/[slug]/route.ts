import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/types";

// 根据 slug 获取已发布的文章（前台公开）
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const article = await prisma.article.findFirst({
      where: {
        slug,
        status: "PUBLISHED", // 只返回已发布文章
      },
      include: {
        author: { select: { id: true, username: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!article) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "文章不存在" },
        { status: 404 }
      );
    }

    // 增加浏览次数
    await prisma.article.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { ...article, viewCount: article.viewCount + 1 },
    });
  } catch (error) {
    console.error("Get article error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "获取文章失败" },
      { status: 500 }
    );
  }
}
