import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CategoryArticles from "@/components/common/CategoryArticles";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;

  const category = await prisma.category.findFirst({
    where: { slug },
    include: {
      articles: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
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
      },
    },
  });

  if (!category) {
    notFound();
  }

  return (
    <CategoryArticles
      categoryName={category.name}
      articles={category.articles}
    />
  );
}
