import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-key"
);

// 需要 ADMIN 权限的路径
const adminPaths = ["/admin", "/api/admin"];
const authPaths = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  // 验证 token 并获取用户信息
  let user: { role?: string } | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      user = payload as { role?: string };
    } catch {
      // Token 无效
    }
  }

  // 检查是否是需要 ADMIN 权限的路径
  const isAdminPath = adminPaths.some((path) => pathname.startsWith(path));

  if (isAdminPath) {
    // 未登录
    if (!user) {
      // API 请求返回 401
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { success: false, error: "未授权" },
          { status: 401 }
        );
      }
      // 页面请求重定向到登录
      const url = new URL("/login", request.url);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    // 已登录但不是管理员
    if (user.role !== "ADMIN") {
      // API 请求返回 403
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { success: false, error: "需要管理员权限" },
          { status: 403 }
        );
      }
      // 页面请求重定向到首页
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // 已登录用户访问登录/注册页面时重定向
  const isAuthPath = authPaths.some((path) => pathname.startsWith(path));
  if (isAuthPath && user) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/login", "/register"],
};
