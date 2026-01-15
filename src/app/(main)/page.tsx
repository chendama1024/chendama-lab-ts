import { prisma } from "@/lib/prisma";
import ArticleList from "@/components/common/ArticleList";

export const revalidate = 60; // 60秒重新验证

export default async function HomePage() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: 10,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      content: true,
      viewCount: true,
      publishedAt: true,
      category: { select: { name: true, slug: true } },
    },
  });

  return <ArticleList articles={articles} />;
}
