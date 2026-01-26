# 陈大码 AI 编程学员专用脚手架 TS 版

一个基于 Next.js 16 + TypeScript + Prisma 构建的现代化内容管理系统（CMS）博客平台。在此脚手架基础上进行业务形态、产品形态、作业、部署等课程的学习与练习

✅️ 不同分支即不同的业务、产品等源码  
✅️ 脚手架内置的测试数据，看下文 seed 环节  
✅️ 内置 Claude Code、Cursor、Windsurf 的 rules 规则
## 功能特性

- **用户认证**：支持用户注册、登录、JWT 身份验证、路由中间件保护
- **文章管理**：创建、编辑、删除、发布文章，支持草稿功能
- **分类管理**：文章分类的增删改查
- **用户管理**：用户角色管理（管理员/普通用户）、用户状态控制
- **仪表盘**：数据统计面板，展示文章数、分类数、用户数、总浏览量
- **前台展示**：文章列表、文章详情、分类浏览
- **软删除**：基于 Prisma Extension 实现全局软删除，自动过滤已删除数据，支持数据恢复  
- **API 分层架构**：便于后续扩展业务场景

## 技术栈

- **框架**: [Next.js 16](https://nextjs.org/) (App Router)
- **语言**: [TypeScript](https://www.typescriptlang.org/)
- **数据库**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Prisma 7.X](https://www.prisma.io/)
- **UI 组件**: [Ant Design 6](https://ant.design/)
- **样式**: [Tailwind CSS 4](https://tailwindcss.com/)
- **认证**: JWT (使用 [jose](https://github.com/panva/jose))
- **密码加密**: [bcryptjs](https://github.com/dcodeIO/bcrypt.js)

## 快速开始

### 环境要求

- Node.js 18+
- PostgreSQL 14+
- pnpm / npm / yarn

### 安装步骤

1. **克隆或者直接下载项目**

2. **安装依赖**

```bash
npm install
# 或
pnpm install
```

3. **配置环境变量**

复制 `.env.example` 为 `.env` ，并填写配置 PgSQL 数据库和影子数据库的连接信息，以及 JWT 密钥：


编辑 `.env` 文件：

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/chendama_lab?schema=public"
SHADOW_DATABASE_URL="postgresql://username:password@localhost:5432/chendama_lab_shadow?schema=public"

# JWT Secret (请使用安全的随机字符串)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

4. **依次执行以下初始化操作**

```bash
# 安装依赖
npm install

# 生成 Prisma Client
npx prisma generate

# 运行数据库迁移
npx prisma migrate dev

# 填充种子数据
npx prisma db seed
```

5. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:20090 查看应用。

### 默认账号

运行种子数据后，可使用以下账号登录：

- **邮箱**: chendama1024@chendama.com
- **密码**: 123456

## 软删除机制

项目使用 Prisma 6.x 的 `$extends` 扩展实现全局软删除，主要特性：

- **自动转换删除操作**：`delete` 和 `deleteMany` 自动转换为更新 `deletedAt` 字段
- **自动过滤查询**：`findMany`、`findFirst`、`findUnique`、`count` 自动过滤 `deletedAt` 不为 null 的记录
- **支持数据恢复**：只需将 `deletedAt` 设置为 `null` 即可恢复数据

示例：

```typescript
// 删除操作会自动转换为软删除
await prisma.article.delete({ where: { id: "xxx" } });
// 实际执行: UPDATE articles SET deleted_at = NOW() WHERE id = 'xxx'

// 查询自动过滤已删除数据
await prisma.article.findMany();
// 实际执行: SELECT * FROM articles WHERE deleted_at IS NULL
```

## API 接口

### 认证相关

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/web/auth/register` | 用户注册 |
| POST | `/api/web/auth/login` | 用户登录 |
| POST | `/api/web/auth/logout` | 用户登出 |
| GET | `/api/web/auth/me` | 获取当前用户信息 |

### 前台接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/web/articles` | 获取文章列表 |
| GET | `/api/web/articles/[slug]` | 获取文章详情 |
| GET | `/api/web/categories` | 获取分类列表 |

### 后台管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/admin/dashboard` | 获取仪表盘数据 |
| GET/POST | `/api/admin/articles` | 文章列表/创建 |
| GET/PUT/DELETE | `/api/admin/articles/[id]` | 文章详情/更新/删除 |
| GET/POST | `/api/admin/categories` | 分类列表/创建 |
| GET/PUT/DELETE | `/api/admin/categories/[id]` | 分类详情/更新/删除 |
| GET/POST | `/api/admin/users` | 用户列表/创建 |
| GET/PUT/DELETE | `/api/admin/users/[id]` | 用户详情/更新/删除 |

