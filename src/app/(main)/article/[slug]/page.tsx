import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ArticleDetail from "@/components/common/ArticleDetail";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;

  const article = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: { select: { username: true } },
      category: { select: { name: true, slug: true } },
    },
  });

  if (!article) {
    notFound();
  }

  // 增加浏览量
  await prisma.article.update({
    where: { id: article.id },
    data: { viewCount: { increment: 1 } },
  });

  return (
    <ArticleDetail
      article={{
        ...article,
        viewCount: article.viewCount + 1,
      }}
    />
  );
}
