export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <p className="text-gray-500 text-sm">
          陈大码 AI 编程 © {new Date().getFullYear()} - 基于 Next.js + Tailwind CSS + Prisma 构建
        </p>
      </div>
    </footer>
  );
}
