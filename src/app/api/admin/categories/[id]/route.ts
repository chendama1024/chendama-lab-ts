import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiResponse } from "@/types";

// 更新分类（后台）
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
    const { name, slug } = body;

    if (!name || !slug) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "名称和别名不能为空" },
        { status: 400 }
      );
    }

    // 检查 slug 是否被其他分类使用
    const existing = await prisma.category.findFirst({
      where: { slug, NOT: { id } },
    });

    if (existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "该别名已被使用" },
        { status: 400 }
      );
    }

    const category = await prisma.category.update({
      where: { id },
      data: { name, slug },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: category,
      message: "更新成功",
    });
  } catch (error) {
    console.error("Update category error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "更新分类失败" },
      { status: 500 }
    );
  }
}

// 删除分类（后台）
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

    // 检查是否有文章使用该分类
    const articleCount = await prisma.article.count({
      where: { categoryId: id },
    });

    if (articleCount > 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: `该分类下有 ${articleCount} 篇文章，无法删除` },
        { status: 400 }
      );
    }

    await prisma.category.delete({
      where: { id },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "删除成功",
    });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "删除分类失败" },
      { status: 500 }
    );
  }
}
