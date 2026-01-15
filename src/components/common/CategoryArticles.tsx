import ArticleCard from "@/components/common/ArticleCard";

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  viewCount: number;
  publishedAt: string | Date | null;
  category: { name: string; slug: string } | null;
}

interface CategoryArticlesProps {
  categoryName: string;
  articles: Article[];
}

export default function CategoryArticles({
  categoryName,
  articles,
}: CategoryArticlesProps) {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{categoryName}</h1>
        <p className="text-gray-500 mt-1">共 {articles.length} 篇文章</p>
      </div>

      {articles.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-100">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500">该分类下暂无文章</p>
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
