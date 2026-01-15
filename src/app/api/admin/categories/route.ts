import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiResponse } from "@/types";

// 获取分类列表（后台）
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { articles: true } },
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

// 创建分类（后台）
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
    const { name, slug } = body;

    if (!name || !slug) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "名称和别名不能为空" },
        { status: 400 }
      );
    }

    // 检查 slug 是否已存在
    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "该别名已存在" },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: { name, slug },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: category,
      message: "创建成功",
    });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "创建分类失败" },
      { status: 500 }
    );
  }
}
