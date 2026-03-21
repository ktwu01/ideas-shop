# 创意仓库

好创意不会消失在这里。AI 帮你捕捉、重温，并发展你最好的想法。

---

## 这是什么

一个轻量化的想法管理平台，专为"X 型学生"设计——那种随时会冒出新点子、但又总是忘掉的人。

**核心流程：**
1. 用自然语言聊出你的想法（不需要列大纲，就像跟朋友说话）
2. AI 自动整理成结构化简报（标题、问题、假设、下一步行动）
3. 想法保存在你的账户里，可设为私密 / 共享 / 公开
4. 每次打开首页，AI 随机"唤醒"一个尘封的想法

**技术栈：**
- **前端：** Next.js 16（App Router）+ Tailwind v4 + React 19
- **数据库 + 认证：** Supabase（PostgreSQL + Magic Link 邮件登录）
- **AI：** Google Gemini 2.0 Flash（或 Anthropic Claude，可切换）
- **部署：** Vercel（推荐）

---

## 本地开发

### 第一步：克隆项目

```bash
git clone <你的仓库地址>
cd ideas-shop
npm install
```

### 第二步：创建 Supabase 项目

1. 打开 [supabase.com](https://supabase.com) → 新建项目
2. 进入项目后，点击左侧 **SQL Editor**
3. 依次运行以下两个 SQL 文件（复制粘贴内容，点击 Run）：
   - `supabase/migrations/001_initial.sql`（建表 + 权限）
   - `supabase/migrations/002_serendipity_fn.sql`（随机唤醒函数）
4. 进入 **Settings → API**，复制：
   - `Project URL`（即 `NEXT_PUBLIC_SUPABASE_URL`）
   - `anon public` key（即 `NEXT_PUBLIC_SUPABASE_ANON_KEY`）
   - `service_role` key（即 `SUPABASE_SERVICE_ROLE_KEY`）

### 第三步：配置 Magic Link 邮件登录

在 Supabase 控制台：

1. **Authentication → URL Configuration**
   - Site URL：`http://localhost:3000`（本地）或你的生产域名
   - Redirect URLs：添加 `http://localhost:3000/auth/confirm`（和生产地址）
2. **Authentication → Email Templates**（可选）：自定义邮件内容

### 第四步：获取 AI API Key

**方案 A：Google Gemini（推荐，有免费额度）**
1. 打开 [aistudio.google.com](https://aistudio.google.com) → Get API Key
2. 复制 API Key

**方案 B：Anthropic Claude**
1. 打开 [console.anthropic.com](https://console.anthropic.com) → API Keys
2. 复制 API Key

### 第五步：创建 `.env.local`

在项目根目录创建 `.env.local` 文件：

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://你的项目ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon_key
SUPABASE_SERVICE_ROLE_KEY=你的service_role_key

# AI 提供商 — 填 "gemini" 或 "anthropic"
AI_PROVIDER=gemini

# Google Gemini（AI_PROVIDER=gemini 时使用）
GOOGLE_GENERATIVE_AI_API_KEY=你的gemini_key

# Anthropic Claude（AI_PROVIDER=anthropic 时使用）
ANTHROPIC_API_KEY=你的anthropic_key
```

> 注意：`SUPABASE_SERVICE_ROLE_KEY` 是高权限密钥，只在服务器端使用，绝不暴露给前端。

### 第六步：启动

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 即可看到产品。

---

## 部署到云端（Vercel）

**不建议用 Cloudflare Pages/Workers。** 本项目使用 Node.js 运行时（Supabase SSR、AI 流式响应），Cloudflare Workers 的 Edge Runtime 不支持。Vercel 免费套餐完全够用。

### 第一步：推送代码到 GitHub

```bash
git remote add origin https://github.com/你的用户名/ideas-shop.git
git push -u origin main
```

### 第二步：在 Vercel 上导入项目

1. 打开 [vercel.com](https://vercel.com) → New Project
2. 选择你的 GitHub 仓库，点击 Import
3. Framework Preset 会自动识别为 **Next.js**，无需修改
4. 点击 **Environment Variables**，填入所有 `.env.local` 里的变量：

| 变量名 | 值 |
|--------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | 你的 Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key |
| `AI_PROVIDER` | `gemini` 或 `anthropic` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini API key（如使用 Gemini）|
| `ANTHROPIC_API_KEY` | Anthropic API key（如使用 Claude）|

5. 点击 **Deploy**，等待约 1-2 分钟

### 第三步：配置 Supabase 生产回调地址

部署完成后，Vercel 会给你一个域名（如 `https://ideas-shop-xxx.vercel.app`）。

回到 Supabase 控制台 → **Authentication → URL Configuration**：
- Site URL 改为你的 Vercel 域名
- Redirect URLs 添加 `https://你的域名/auth/confirm`

之后每次 `git push main`，Vercel 会自动重新部署。

---

## 数据库结构

```
ideas
├── id             UUID（主键）
├── user_id        UUID（关联 auth.users）
├── title          TEXT
├── brief          JSONB（AI 整理的结构化简报）
├── conversation_log JSONB（AI 对话记录，仅自己可见）
├── ai_plan        JSONB（AI 生成的执行计划，异步生成）
├── visibility     TEXT（'private' | 'shared' | 'open'）
├── share_token    UUID（分享链接 token）
├── last_viewed_at TIMESTAMPTZ
└── created_at     TIMESTAMPTZ

contrib_log（归因日志，只追加不修改）
├── id, idea_id, user_id, action, created_at
```

所有表启用了 **Row Level Security（RLS）**：
- 私密想法：仅创建者可读写
- 共享想法：有链接的人可读（通过 share_token）
- 公开想法：所有人可发现

---

## 常用命令

```bash
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run test       # 运行单元测试（vitest）
npm run test:watch # 监听模式运行测试
npm run lint       # ESLint 检查
```

---

## 环境变量一览

| 变量名 | 必填 | 说明 |
|--------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase 项目地址 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase 匿名公钥（前端可见）|
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase 服务端高权限密钥（仅服务器）|
| `AI_PROVIDER` | ✅ | `gemini` 或 `anthropic` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini 时必填 | Google AI Studio API Key |
| `ANTHROPIC_API_KEY` | Anthropic 时必填 | Anthropic Console API Key |

---

## 项目结构

```
app/
├── page.tsx                    # 首页（访客看 Landing，登录后看 Dashboard）
├── capture/page.tsx            # AI 对话捕捉想法
├── ideas/[id]/page.tsx         # 想法详情（简报 + AI 计划 + 可见性）
├── ideas/share/[token]/page.tsx # 公开分享页
├── auth/confirm/page.tsx       # Magic Link 回调
├── api/chat/route.ts           # AI 对话流（Gemini/Claude 流式输出）
├── api/ideas/extract/route.ts  # 从对话提取结构化简报
├── api/ideas/route.ts          # 保存 / 列出想法
├── api/ideas/[id]/route.ts     # 获取单个想法
├── api/ideas/[id]/plan/route.ts # 生成 AI 执行计划
└── api/ideas/[id]/visibility/route.ts # 更新可见性

components/
├── NavBar.tsx          # 顶栏 + 移动端底部导航
├── IdeaBrief.tsx       # 结构化简报展示
├── PlanSteps.tsx       # AI 计划步骤列表
├── VisibilityStrip.tsx # 私密/共享/公开 切换
├── SerendipityCard.tsx # 随机唤醒的旧想法卡片
├── IdeaCard.tsx        # 想法列表项
├── MagicLinkPrompt.tsx # 访客保存想法后的邮件登录提示
├── DraftRecoveryBanner.tsx # 草稿恢复提示
└── Toast.tsx           # 操作反馈提示

lib/
├── ai/capture.ts       # extractBrief（AI 提取简报逻辑）
├── ai/prompts.ts       # 系统提示词
├── ai/provider.ts      # Gemini/Anthropic 切换
├── schemas/idea.ts     # Zod 数据验证 schema
├── supabase/           # 客户端/服务端 Supabase 实例
├── draft.ts            # localStorage 草稿 + 待认领 idea ID
└── types.ts            # 共享 TypeScript 类型
```

---

## 关于云服务费用

| 服务 | 免费额度 | 说明 |
|------|----------|------|
| **Vercel** | 免费（Hobby 套餐） | 个人项目完全够用 |
| **Supabase** | 免费（500MB 存储，50,000 MAU） | 超出后按量付费 |
| **Google Gemini** | 每分钟 15 次请求（免费层） | 日常使用绰绰有余 |
| **Anthropic Claude** | 无免费额度，按 token 计费 | 约 $0.003 / 次请求 |

对于个人项目或小团队，**三个服务加起来费用基本为零**。

---

原始想法来自 **俞承霖（Yu Chenglin）和吴叩天讨论**，2026 年 3 月。
