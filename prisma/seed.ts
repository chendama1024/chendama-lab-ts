import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const SALT_ROUNDS = 10;

async function main() {
  console.log("🌱 开始初始化数据...\n");

  // 1. 创建管理员账户
  console.log("👤 创建管理员账户...");
  const hashedPassword = await bcrypt.hash("123456", SALT_ROUNDS);
  const admin = await prisma.user.upsert({
    where: { email: "chendama1024@chendama.com" },
    update: {},
    create: {
      email: "chendama1024@chendama.com",
      username: "chendama1024",
      password: hashedPassword,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });
  console.log(`   ✅ 管理员: ${admin.username} (${admin.email})\n`);

  // 2. 创建分类
  console.log("📂 创建文章分类...");
  const categories = [
    { name: "AI 编程入门", slug: "ai-programming-basics" },
    { name: "Cursor 实战", slug: "cursor-practice" },
    { name: "Claude Code", slug: "claude-code" },
    { name: "全栈开发", slug: "fullstack-development" },
    { name: "项目实战", slug: "project-practice" },
    { name: "部署上线", slug: "deployment" },
    { name: "学习方法", slug: "learning-methods" },
  ];

  const createdCategories: Record<string, string> = {};
  for (const cat of categories) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories[cat.slug] = category.id;
    console.log(`   ✅ ${category.name}`);
  }
  console.log("");

  // 3. 创建示例文章
  console.log("📝 创建示例文章...");
  const articles = [
    {
      title: "欢迎来到陈大码 AI 编程",
      slug: "welcome-to-chendama",
      excerpt:
        "陈大码 AI 编程，专注于企业和商业级应用开发教学。让零基础学员通过 AI 时代的学习方法，掌握真正的开发全流程。",
      content: `# 欢迎来到陈大码 AI 编程

## 我们是谁

陈大码 AI 编程是一个专注于**企业和商业级应用**开发教学的平台。我们的目标是帮助**零基础学员**，通过 AI 时代的学习方法和 AI 编程工具，搞定自己的 Idea，学会真正的开发全流程，并 Hold 住项目迭代和上线。

## 为什么选择我们

### 1. AI 时代的学习方法
传统编程学习需要花费大量时间在语法记忆上，而在 AI 时代，我们更注重：
- 理解编程思维和逻辑
- 学会与 AI 协作开发
- 掌握项目架构设计

### 2. 真实项目驱动
我们不教"玩具项目"，每个案例都是：
- 可以实际上线运营的产品
- 符合企业级开发规范
- 具备完整的开发流程

### 3. 全流程覆盖
从想法到上线，我们覆盖：
- 需求分析与产品设计
- 技术选型与架构设计
- 编码实现与测试
- 部署上线与运维

## 开始你的 AI 编程之旅

准备好了吗？让我们一起用 AI 改变编程学习的方式！`,
      categorySlug: "ai-programming-basics",
      status: "PUBLISHED" as const,
    },
    {
      title: "Cursor：AI 编程的最佳入门工具",
      slug: "cursor-best-ai-coding-tool",
      excerpt:
        "Cursor 是目前最适合入门的 AI 编程工具，它将 AI 能力深度集成到代码编辑器中，让编程变得前所未有的简单。",
      content: `# Cursor：AI 编程的最佳入门工具

## 什么是 Cursor

Cursor 是一款基于 VS Code 的 AI 代码编辑器，它将 AI 能力深度集成到开发流程中。对于想要入门 AI 编程的学员来说，Cursor 是最佳选择。

## 为什么推荐 Cursor

### 1. 低门槛
- 基于熟悉的 VS Code 界面
- 无需复杂配置，开箱即用
- 支持中文对话

### 2. 强大的 AI 能力
- **Tab 补全**：智能代码补全，比传统补全更懂上下文
- **Chat 对话**：可以用自然语言描述需求，AI 帮你写代码
- **Composer**：多文件编辑，适合大规模重构

### 3. 适合学习
- 可以随时询问代码含义
- AI 会解释每一步操作
- 遇到错误时 AI 帮你分析原因

## 快速开始

1. 下载安装 Cursor：https://cursor.com
2. 登录你的账号
3. 打开一个项目，按 Cmd+K 开始对话

## 学习建议

初学者建议从以下顺序学习：
1. 熟悉基本界面和快捷键
2. 练习使用 Tab 补全
3. 学会用 Chat 询问问题
4. 掌握 Composer 进行复杂修改

记住：AI 是你的编程助手，但你需要学会如何正确地"指挥"它！`,
      categorySlug: "cursor-practice",
      status: "PUBLISHED" as const,
    },
    {
      title: "Claude Code：终端中的 AI 编程利器",
      slug: "claude-code-terminal-ai",
      excerpt:
        "Claude Code 是 Anthropic 官方推出的命令行 AI 编程工具，适合有一定基础的开发者，提供更强大的自主编程能力。",
      content: `# Claude Code：终端中的 AI 编程利器

## 什么是 Claude Code

Claude Code 是 Anthropic（Claude 的开发公司）官方推出的命令行 AI 编程工具。相比 Cursor，它更适合有一定基础的开发者，提供更强大的自主编程能力。

## Claude Code vs Cursor

| 特性 | Cursor | Claude Code |
|------|--------|-------------|
| 界面 | 图形化编辑器 | 命令行终端 |
| 适合人群 | 初学者友好 | 有一定基础 |
| AI 自主性 | 需要频繁确认 | 可以自主完成复杂任务 |
| 多文件操作 | 需要手动选择 | 自动识别相关文件 |

## Claude Code 的优势

### 1. 更强的自主性
Claude Code 可以：
- 自动分析项目结构
- 自主决定修改哪些文件
- 运行命令验证结果

### 2. 终端原生
- 与你的开发工作流无缝集成
- 支持 SSH 远程开发
- 可以结合其他命令行工具

### 3. 更适合复杂任务
- 大规模重构
- 多步骤的功能开发
- 调试复杂问题

## 学习路径建议

1. **先学 Cursor**：建立 AI 编程的基本概念
2. **再学 Claude Code**：提升到更高效的开发方式
3. **结合使用**：根据任务选择合适的工具

## 安装使用

\`\`\`bash
# 安装
npm install -g @anthropic-ai/claude-code

# 使用
claude
\`\`\`

开始你的 Claude Code 之旅吧！`,
      categorySlug: "claude-code",
      status: "PUBLISHED" as const,
    },
    {
      title: "零基础如何开始全栈开发",
      slug: "zero-to-fullstack",
      excerpt:
        "全栈开发看起来很复杂，但在 AI 时代，零基础学员完全可以通过正确的方法快速入门，搭建自己的完整应用。",
      content: `# 零基础如何开始全栈开发

## 什么是全栈开发

全栈开发指的是同时掌握前端和后端开发能力，能够独立完成一个完整应用的开发。

### 传统全栈需要掌握
- 前端：HTML、CSS、JavaScript、React/Vue
- 后端：Node.js/Python/Java、数据库、API 设计
- 运维：服务器、部署、CI/CD

这看起来很多，但别担心！

## AI 时代的全栈学习

在 AI 时代，我们的学习方式完全不同：

### 1. 框架优先
不要从 HTML/CSS 基础开始，直接学习现代全栈框架：
- **Next.js**：React 全栈框架，一个框架搞定前后端
- **Nuxt**：Vue 全栈框架

### 2. AI 辅助编码
- 用 Cursor/Claude Code 写代码
- 不懂的语法让 AI 解释
- 遇到错误让 AI 帮你修

### 3. 项目驱动学习
- 从实际项目开始
- 遇到问题再学习相关知识
- 边做边学，效率最高

## 推荐学习路线

### 第一周：环境搭建
- 安装 Node.js、VS Code/Cursor
- 创建第一个 Next.js 项目
- 了解项目结构

### 第二周：前端基础
- 学习 React 组件概念
- 使用 Tailwind CSS 或 Ant Design
- 完成几个简单页面

### 第三周：后端 API
- 学习 Next.js API Routes
- 连接数据库（Prisma + PostgreSQL）
- 实现 CRUD 操作

### 第四周：完整项目
- 整合前后端
- 添加用户认证
- 部署上线

## 记住

在 AI 时代，**理解比记忆更重要**。你不需要记住所有语法，但需要理解：
- 代码是如何组织的
- 数据是如何流动的
- 问题应该如何拆解

让我们开始吧！`,
      categorySlug: "fullstack-development",
      status: "PUBLISHED" as const,
    },
    {
      title: "实战项目：从零搭建企业官网",
      slug: "project-corporate-website",
      excerpt:
        "通过一个真实的企业官网项目，学习完整的开发流程：需求分析、技术选型、编码实现、部署上线。",
      content: `# 实战项目：从零搭建企业官网

## 项目介绍

企业官网是最常见的商业项目之一。通过这个项目，你将学会：
- 需求分析与功能规划
- 技术选型决策
- 完整的开发流程
- 部署上线

## 需求分析

### 核心功能
1. **首页**：公司介绍、核心业务、成功案例
2. **产品/服务页**：详细的产品介绍
3. **新闻/博客**：公司动态、行业资讯
4. **关于我们**：公司历史、团队介绍
5. **联系我们**：联系方式、在线表单

### 技术需求
- SEO 友好
- 响应式设计（PC + 移动端）
- 后台管理系统
- 高性能、安全

## 技术选型

### 前端框架：Next.js
- 服务端渲染，SEO 友好
- React 生态，组件丰富
- 内置路由、API Routes

### UI 组件：Ant Design
- 企业级组件库
- 设计规范统一
- 开箱即用

### 数据库：PostgreSQL + Prisma
- 关系型数据库，数据一致性好
- Prisma 提供类型安全的 ORM

### 部署：Vercel
- Next.js 官方推荐
- 自动 CI/CD
- 全球 CDN

## 开发步骤概览

### 1. 项目初始化
\`\`\`bash
npx create-next-app@latest corporate-website
cd corporate-website
\`\`\`

### 2. 安装依赖
\`\`\`bash
npm install antd @ant-design/nextjs-registry
npm install prisma @prisma/client
\`\`\`

### 3. 数据库设计
设计核心数据表：
- 页面内容
- 新闻文章
- 联系表单

### 4. 功能开发
按模块逐步开发各个功能

### 5. 测试优化
- 功能测试
- 性能优化
- SEO 检查

### 6. 部署上线
- 配置域名
- 部署到 Vercel
- 监控运维

## 下一步

准备好开始了吗？跟着我们的详细教程，一步步完成这个项目！`,
      categorySlug: "project-practice",
      status: "PUBLISHED" as const,
    },
    {
      title: "项目部署：从本地到云端",
      slug: "deployment-guide",
      excerpt:
        "开发完成只是第一步，让你的项目真正上线运行才是关键。本文介绍几种常见的部署方案。",
      content: `# 项目部署：从本地到云端

## 为什么部署很重要

开发完成只是第一步，让你的项目真正上线运行才是关键。很多初学者卡在这一步，我们来系统地学习。

## 部署方案对比

### 1. Vercel（推荐新手）

**适合**：Next.js、静态网站
**优点**：
- 与 Git 集成，push 自动部署
- 免费额度足够个人项目
- 全球 CDN，速度快

**使用方法**：
\`\`\`bash
npm i -g vercel
vercel
\`\`\`

### 2. 云服务器（适合学习）

**适合**：需要完全控制的项目
**优点**：
- 学习 Linux 运维知识
- 可以部署任何类型应用
- 长期成本可控

**常用云厂商**：
- 阿里云 ECS
- 腾讯云 CVM
- AWS EC2

### 3. 容器化部署（进阶）

**适合**：企业级应用
**优点**：
- 环境一致性
- 便于扩展
- 行业标准

**技术栈**：
- Docker 容器
- Kubernetes 编排
- 云原生部署

## 新手推荐路线

1. **第一个项目**：用 Vercel 部署，体验完整流程
2. **第二个项目**：尝试云服务器，学习基础运维
3. **进阶项目**：学习 Docker，了解容器化

## Vercel 部署实战

### 步骤 1：准备项目
确保项目可以正常运行：
\`\`\`bash
npm run build
npm run start
\`\`\`

### 步骤 2：连接 Git
将项目推送到 GitHub

### 步骤 3：导入 Vercel
1. 访问 vercel.com
2. 点击 "New Project"
3. 选择你的 Git 仓库
4. 配置环境变量
5. 点击 Deploy

### 步骤 4：绑定域名
在 Vercel 控制台添加自定义域名

## 常见问题

### Q: 环境变量怎么配置？
A: 在 Vercel 控制台的 Settings > Environment Variables 中添加

### Q: 数据库怎么办？
A: 推荐使用云数据库服务，如：
- Supabase（免费）
- PlanetScale（免费）
- 阿里云 RDS

### Q: 部署失败怎么排查？
A: 查看 Vercel 的构建日志，通常会显示具体错误

## 总结

部署不是终点，而是新的起点。上线后你需要：
- 监控应用状态
- 及时处理错误
- 持续优化性能

祝你的项目顺利上线！`,
      categorySlug: "deployment",
      status: "PUBLISHED" as const,
    },
    {
      title: "AI 时代的高效学习方法",
      slug: "ai-era-learning-methods",
      excerpt:
        "AI 改变了编程，也改变了学习编程的方式。掌握正确的学习方法，让你的学习效率提升 10 倍。",
      content: `# AI 时代的高效学习方法

## 传统学习 vs AI 时代学习

### 传统学习方式
1. 系统学习语法基础
2. 大量刷题练习
3. 记忆 API 和用法
4. 遇到问题查文档/搜索

**问题**：耗时长、容易遗忘、枯燥乏味

### AI 时代学习方式
1. 项目驱动，边做边学
2. 理解概念，不记语法
3. AI 辅助，即问即答
4. 快速迭代，持续反馈

**优势**：高效、有趣、实用

## 核心学习原则

### 1. 理解优于记忆

不要试图记住所有语法，而是理解：
- 这个概念是做什么的？
- 为什么要这样设计？
- 什么时候该用它？

语法细节让 AI 帮你写，你只需要知道"要什么"。

### 2. 项目驱动学习

不要从基础语法开始，而是：
1. 找一个想做的项目
2. 开始动手做
3. 遇到问题再学习
4. 解决问题继续前进

这样学到的知识最扎实，因为有实际应用场景。

### 3. 善用 AI 助手

AI 是你的：
- **老师**：解释概念、分析代码
- **助手**：写代码、改 bug
- **顾问**：技术选型、架构设计

学会提问是关键技能！

### 4. 快速反馈循环

- 写完代码立即运行
- 发现错误立即修复
- 完成功能立即测试

不要积累问题，保持短反馈循环。

## 具体学习建议

### 每日学习
- 固定时间，每天 1-2 小时
- 专注一个小目标
- 记录遇到的问题和解决方案

### 每周复盘
- 总结本周学到的新知识
- 整理常用的代码片段
- 规划下周学习目标

### 遇到困难
1. 先尝试自己解决 10 分钟
2. 向 AI 提问，获取思路
3. 如果还不懂，查找教程/文档
4. 实在解决不了，记录下来，继续前进

## 学习资源推荐

### 官方文档
- Next.js：https://nextjs.org/docs
- React：https://react.dev
- Prisma：https://prisma.io/docs

### AI 工具
- Cursor：最适合入门
- Claude Code：进阶使用
- ChatGPT/Claude：通用问答

### 社区
- GitHub：看优秀项目源码
- Stack Overflow：技术问答
- 掘金/思否：中文技术社区

## 最后的话

学习编程是一场马拉松，不是短跑。保持耐心，享受过程，你一定能成功！

记住：在 AI 时代，**会提问的人**比会写代码的人更有优势。`,
      categorySlug: "learning-methods",
      status: "PUBLISHED" as const,
    },
  ];

  for (const article of articles) {
    const categoryId = article.categorySlug
      ? createdCategories[article.categorySlug]
      : null;

    const created = await prisma.article.upsert({
      where: { slug: article.slug },
      update: {},
      create: {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        status: article.status,
        authorId: admin.id,
        categoryId: categoryId,
        publishedAt: article.status === "PUBLISHED" ? new Date() : null,
        viewCount: Math.floor(Math.random() * 500) + 50,
      },
    });
    console.log(`   ✅ ${created.title}`);
  }

  console.log("\n🎉 数据初始化完成！\n");
  console.log("📊 数据统计：");
  console.log(`   - 管理员账户: 1`);
  console.log(`   - 文章分类: ${categories.length}`);
  console.log(`   - 示例文章: ${articles.length}`);
  console.log("\n🔐 管理员登录信息：");
  console.log(`   - 邮箱: chendama1024@chendama.com`);
  console.log(`   - 密码: 123456`);
}

main()
  .catch((e) => {
    console.error("❌ 初始化失败：", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
