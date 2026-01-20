import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

/**
 * 创建带软删除扩展的 Prisma 客户端
 * Prisma 7.x 使用驱动适配器连接数据库
 */
function createPrismaClient() {
  // 创建 PostgreSQL 适配器
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  });

  // 使用适配器创建 PrismaClient
  const client = new PrismaClient({ adapter });

  // 使用 Prisma 扩展实现软删除
  const extendedClient = client.$extends({
    name: "softDelete",
    query: {
      // User 模型的软删除处理
      user: {
        async delete({ args, query }) {
          // 将 delete 转换为软删除
          return client.user.update({
            ...args,
            data: { deletedAt: new Date() },
          });
        },
        async deleteMany({ args }) {
          // 将 deleteMany 转换为软删除
          return client.user.updateMany({
            ...args,
            data: { deletedAt: new Date() },
          });
        },
        async findUnique({ args, query }) {
          // 自动过滤已删除数据
          const result = await query(args);
          if (result?.deletedAt) return null;
          return result;
        },
        async findFirst({ args, query }) {
          // 自动添加 deletedAt 过滤
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
        async findMany({ args, query }) {
          // 自动添加 deletedAt 过滤
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
        async count({ args, query }) {
          // 自动添加 deletedAt 过滤
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
      },
      // Category 模型的软删除处理
      category: {
        async delete({ args }) {
          return client.category.update({
            ...args,
            data: { deletedAt: new Date() },
          });
        },
        async deleteMany({ args }) {
          return client.category.updateMany({
            ...args,
            data: { deletedAt: new Date() },
          });
        },
        async findUnique({ args, query }) {
          const result = await query(args);
          if (result?.deletedAt) return null;
          return result;
        },
        async findFirst({ args, query }) {
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
        async findMany({ args, query }) {
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
        async count({ args, query }) {
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
      },
      // Article 模型的软删除处理
      article: {
        async delete({ args }) {
          return client.article.update({
            ...args,
            data: { deletedAt: new Date() },
          });
        },
        async deleteMany({ args }) {
          return client.article.updateMany({
            ...args,
            data: { deletedAt: new Date() },
          });
        },
        async findUnique({ args, query }) {
          const result = await query(args);
          if (result?.deletedAt) return null;
          return result;
        },
        async findFirst({ args, query }) {
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
        async findMany({ args, query }) {
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
        async count({ args, query }) {
          return query({
            ...args,
            where: { ...args.where, deletedAt: null },
          });
        },
      },
    },
  });

  return extendedClient;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
