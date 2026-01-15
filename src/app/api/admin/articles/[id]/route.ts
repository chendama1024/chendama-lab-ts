import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiResponse } from "@/types";

// 获取单篇文章（后台）
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const article = await prisma.article.findUnique({
      where: { id },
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

    return NextResponse.json<ApiResponse>({
      success: true,
      data: article,
    });
  } catch (error) {
    console.error("Get article error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "获取文章失败" },
      { status: 500 }
    );
  }
}

// 更新文章（后台）
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { title, slug, content, excerpt, categoryId, status } = body;

    if (!title || !slug || !content) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "标题、别名和内容不能为空" },
        { status: 400 }
      );
    }

    // 检查文章是否存在
    const existingArticle = await prisma.article.findUnique({
      where: { id },
    });

    if (!existingArticle) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "文章不存在" },
        { status: 404 }
      );
    }

    // 检查 slug 是否被其他文章使用
    const slugConflict = await prisma.article.findFirst({
      where: { slug, NOT: { id } },
    });

    if (slugConflict) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "该别名已被使用" },
        { status: 400 }
      );
    }

    // 处理发布时间
    let publishedAt = existingArticle.publishedAt;
    if (status === "PUBLISHED" && !existingArticle.publishedAt) {
      publishedAt = new Date();
    } else if (status === "DRAFT") {
      publishedAt = null;
    }

    const article = await prisma.article.update({
      where: { id },
      data: {
        title,
        slug,
        content,
        excerpt: excerpt || null,
        categoryId: categoryId || null,
        status,
        publishedAt,
      },
      include: {
        author: { select: { id: true, username: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: article,
      message: "更新成功",
    });
  } catch (error) {
    console.error("Update article error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "更新文章失败" },
      { status: 500 }
    );
  }
}

// 删除文章（后台）
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const { id } = await params;

    await prisma.article.delete({
      where: { id },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "删除成功",
    });
  } catch (error) {
    console.error("Delete article error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "删除文章失败" },
      { status: 500 }
    );
  }
}
