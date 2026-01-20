import { Role, Status, ArticleStatus } from "@/generated/prisma/client";

export type { Role, Status, ArticleStatus };

export interface UserPayload {
  id: string;
  email: string;
  username: string;
  role: Role;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ArticleWithRelations {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: ArticleStatus;
  viewCount: number;
  authorId: string;
  categoryId: string | null;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  author: {
    id: string;
    username: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
}
