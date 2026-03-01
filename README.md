# CHINACNU Steel - Expo Quote System (展会扫码实时报价系统)

展会现场客户扫二维码 → 填写需求 → 销售后台实时报价 → 客户刷新查看报价结果。

---

## 项目文件结构

```
├── public/
│   ├── index.html        # 客户端页面（扫码填表 + 查看报价状态）
│   ├── admin.html         # 后台管理页面（销售团队使用）
│   └── style.css          # 样式文件
├── functions/
│   └── api/
│       ├── submit.js      # POST /api/submit  客户提交需求
│       ├── status.js      # GET  /api/status   客户查询报价状态
│       └── admin/
│           ├── list.js    # GET  /api/admin/list   后台拉取需求列表
│           └── quote.js   # POST /api/admin/quote  后台填写报价
└── README.md
```

---

## 部署步骤（完全不需要代码知识）

### 第 1 步：在 GitHub 创建仓库

1. 打开 https://github.com 并登录
2. 点击右上角 **+** → **New repository**
3. Repository name 填：`expo-quote`（或任意名称）
4. 选择 **Public** 或 **Private** 均可
5. 点击 **Create repository**
6. 在你的电脑上，把本项目的所有文件（保持文件夹结构）上传到这个仓库：
   - 方法 A（最简单）：在 GitHub 仓库页面点击 **uploading an existing file**，把 `public` 文件夹、`functions` 文件夹、`README.md` 全部拖进去
   - 方法 B：使用 VS Code 的 Git 功能推送

> **注意**：必须保持文件夹结构！`public/index.html` 不能变成 `index.html`，`functions/api/submit.js` 不能变成 `submit.js`。

### 第 2 步：在 Cloudflare Pages 创建项目

1. 打开 https://dash.cloudflare.com 并登录
2. 左侧菜单点击 **Workers & Pages**
3. 点击 **Create** → **Pages** → **Connect to Git**
4. 授权 GitHub 并选择刚才创建的 `expo-quote` 仓库
5. **Build settings 设置**：
   - **Framework preset**：None
   - **Build command**：**留空（不要填任何内容）**
   - **Build output directory**：`public`
6. 点击 **Save and Deploy**
7. 等待部署完成，你会得到一个 `xxx.pages.dev` 的网址

### 第 3 步：创建 KV 命名空间并绑定

1. 在 Cloudflare 控制台左侧菜单，点击 **Workers & Pages** → **KV**
2. 点击 **Create a namespace**
3. Namespace name 填：`expo-quotes`（或任意名称）
4. 点击 **Add**
5. 回到你的 Pages 项目 → **Settings** → **Functions** → 往下找到 **KV namespace bindings**
6. 点击 **Add binding**：
   - **Variable name**：`QUOTES`（⚠️ 必须大写，必须完全一致）
   - **KV namespace**：选择刚才创建的 `expo-quotes`
7. 对 **Production** 和 **Preview** 环境都要绑定
8. 点击 **Save**

### 第 4 步：设置环境变量 ADMIN_KEY

1. 在 Pages 项目 → **Settings** → **Environment variables**
2. 点击 **Add variable**：
   - **Variable name**：`ADMIN_KEY`
   - **Value**：`995918462`
3. 对 **Production** 和 **Preview** 环境都要设置
4. 点击 **Save**
5. 回到 **Deployments** 页面，点击最新部署的 **...** → **Retry deployment**（重新部署使变量生效）

### 第 5 步：绑定自定义域名

1. 在 Pages 项目 → **Custom domains**
2. 点击 **Set up a custom domain**
3. 输入：`quote.cnuday.com`
4. Cloudflare 会自动配置 DNS（前提是 `cnuday.com` 已经在你的 Cloudflare 账户中管理）
5. 等待 SSL 证书生效（通常几分钟）

---

## 如何使用

### 客户端（给客户扫码）

- 链接：`https://quote.cnuday.com/`（或你的 pages.dev 地址）
- 制作一个二维码，内容就是这个链接，打印出来放在展位上
- 客户扫码后填写产品需求，提交后得到一个 Request ID
- 客户可以通过 `https://quote.cnuday.com/?id=xxx` 随时查看报价状态

### 后台管理（销售团队使用）

- 链接：`https://quote.cnuday.com/admin.html?key=995918462`
- ⚠️ **不要把这个链接发给客户！**
- 打开后可以：
  1. 点击「Fetch Latest Requests」查看最新的客户需求
  2. 点击需求上的 Request ID 可以快速填写报价
  3. 在「Submit Quote」区域填写报价内容并保存
  4. 客户那边会自动刷新看到报价结果

---

## 常见错误排查

### "KV namespace QUOTES is not bound"
- 原因：没有创建 KV 或没有正确绑定
- 解决：按第 3 步操作，确保 Variable name 填的是 `QUOTES`（全大写）
- 绑定后需要重新部署才生效

### "ADMIN_KEY environment variable is not set"
- 原因：没有设置环境变量
- 解决：按第 4 步操作，设置后需要重新部署

### 后台返回 401 Unauthorized
- 原因：输入的 key 和环境变量 ADMIN_KEY 不匹配
- 解决：检查 URL 中的 key 参数或手动输入的 key 是否正确

### 页面返回 404
- 可能原因：
  1. Build output directory 没有设置为 `public`
  2. 文件结构不对，`index.html` 应该在 `public/` 文件夹内
  3. Functions 文件路径不对，应该是 `functions/api/submit.js` 而不是其他路径

### API 返回 404 或 405
- 确保 `functions` 文件夹在项目根目录（和 `public` 同级）
- 确保文件名正确：`functions/api/submit.js`，不是 `functions/api/submit.ts`

### 部署后修改了环境变量或 KV 绑定但不生效
- 修改设置后需要重新部署：在 Deployments 中 Retry 最新的部署

---

## 技术说明

- 前端：纯 HTML/CSS/JS，无需任何构建工具或依赖
- 后端：Cloudflare Pages Functions（自动识别 `functions/` 目录中的文件作为 API 路由）
- 数据存储：Cloudflare KV（键值存储，免费额度足够展会使用）
- 域名/SSL：Cloudflare 自动配置
