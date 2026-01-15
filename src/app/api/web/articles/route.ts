import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse, PaginatedResponse, ArticleWithRelations } from "@/types";

// 获取已发布的文章列表（前台公开）
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const categoryId = searchParams.get("categoryId");

    const where: Record<string, unknown> = {
      status: "PUBLISHED", // 前台只显示已发布文章
    };
    if (categoryId) where.categoryId = categoryId;

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { publishedAt: "desc" },
        include: {
          author: { select: { id: true, username: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.article.count({ where }),
    ]);

    const response: PaginatedResponse<ArticleWithRelations> = {
      data: articles as ArticleWithRelations[],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };

    return NextResponse.json<ApiResponse>({
      success: true,
      data: response,
    });
  } catch (error) {
    console.error("Get articles error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "获取文章失败" },
      { status: 500 }
    );
  }
}
