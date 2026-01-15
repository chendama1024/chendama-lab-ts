import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiResponse, PaginatedResponse, ArticleWithRelations } from "@/types";

// 获取文章列表（后台）
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status");
    const categoryId = searchParams.get("categoryId");

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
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

// 创建文章（后台）
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, slug, content, excerpt, categoryId, status } = body;

    if (!title || !slug || !content) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "标题、别名和内容不能为空" },
        { status: 400 }
      );
    }

    // 检查 slug 是否已存在
    const existing = await prisma.article.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "该别名已存在" },
        { status: 400 }
      );
    }

    const article = await prisma.article.create({
      data: {
        title,
        slug,
        content,
        excerpt: excerpt || null,
        categoryId: categoryId || null,
        status: status || "DRAFT",
        authorId: admin.id,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
      },
      include: {
        author: { select: { id: true, username: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: article,
      message: "创建成功",
    });
  } catch (error) {
    console.error("Create article error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "创建文章失败" },
      { status: 500 }
    );
  }
}
