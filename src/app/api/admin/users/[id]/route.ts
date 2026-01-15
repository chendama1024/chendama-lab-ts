import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiResponse } from "@/types";

// 更新用户状态/角色（后台）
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
    const { status, role } = body;

    // 不能修改自己的状态
    if (id === admin.id && status === "DISABLED") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "不能禁用自己的账号" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (status) updateData.status = status;
    if (role) updateData.role = role;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        phone: true,
        username: true,
        role: true,
        status: true,
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: user,
      message: "更新成功",
    });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "更新用户失败" },
      { status: 500 }
    );
  }
}

// 删除用户（后台）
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

    // 不能删除自己
    if (id === admin.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "不能删除自己的账号" },
        { status: 400 }
      );
    }

    // 检查用户是否有文章
    const articleCount = await prisma.article.count({
      where: { authorId: id },
    });

    if (articleCount > 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: `该用户有 ${articleCount} 篇文章，无法删除` },
        { status: 400 }
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      message: "删除成功",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "删除用户失败" },
      { status: 500 }
    );
  }
}
