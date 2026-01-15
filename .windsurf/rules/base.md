---
trigger: always_on
---

- 使用中文回答
- 数据库变更，请采用标准的 Prisma Migrate 流程，不要直接操作数据库，不要执行 db push 之类的跳过 Prisma Migrate 的命令
- 开发框架是 Next.js
- 控制台 UI 开发框架是 AntDesign
- 前台 UI 组件是 Tailwind CSS
- ORM 框架是 Prisma
- 数据库是 PostgreSQL
- 系统有全局软删除机制，进行数据库操作时，不要再进行类似操作
- 不要运行开发服务器，我自己运行
- @README.md 文件是系统的说明文档
- 控制台的接口和界面，需要双重身份验证兜底，请参考现有的实现