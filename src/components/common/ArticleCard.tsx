import Link from "next/link";
import dayjs from "dayjs";

interface ArticleCardProps {
  article: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    viewCount: number;
    publishedAt: string | Date | null;
    category: { name: string; slug: string } | null;
  };
}

export default function ArticleCard({ article }: ArticleCardProps) {
  const excerpt =
    article.excerpt || article.content.substring(0, 150) + "...";

  return (
    <article className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <Link href={`/article/${article.slug}`} className="block group">
        <h2 className="text-xl font-semibold text-gray-900 group-hover:text-primary transition-colors mb-3">
          {article.title}
        </h2>
      </Link>

      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
        {article.category && (
          <Link
            href={`/category/${article.category.slug}`}
            className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            {article.category.name}
          </Link>
        )}
        <span className="inline-flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {article.publishedAt
            ? dayjs(article.publishedAt).format("YYYY-MM-DD")
            : "未发布"}
        </span>
        <span className="inline-flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          {article.viewCount} 次浏览
        </span>
      </div>

      <p className="text-gray-600 leading-relaxed line-clamp-2 mb-4">
        {excerpt}
      </p>

      <Link
        href={`/article/${article.slug}`}
        className="inline-flex items-center text-primary hover:text-primary-dark font-medium text-sm transition-colors"
      >
        阅读全文
        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    </article>
  );
}
