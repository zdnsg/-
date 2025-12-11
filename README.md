极速通讯录 Pro (Extreme Address Book)

基于 React + Tailwind CSS 构建的现代化联系人管理系统，支持批量导入导出、联系人收藏及多维度信息管理。

1. 项目简介

本项目是一个响应式的 Web 通讯录应用，旨在解决传统通讯录操作繁琐、界面陈旧的问题。项目采用 组件化开发思想，实现了增删改查（CRUD）、CSV 数据导入导出、本地收藏夹等核心功能。

核心亮点：针对 Excel 打开 CSV 文件时常见的“中文乱码”和“手机号变科学计数法”问题进行了底层算法优化，实现了完美的数据兼容。

2. 功能特性 (Features)

📱 现代化 UI 交互

采用 Tailwind CSS 设计的卡片式布局。

支持移动端/桌面端响应式适配。

具备“展开/收起详情”的平滑过渡动画。

集成随机头像生成功能 (DiceBear API)。

💾 高效数据管理

CSV 批量导入：自动解析字段，支持去重。

CSV 一键导出：内置 BOM 头和制表符处理，修复 Excel 乱码与格式错误。

⭐ 个性化体验

特别关注：一键星标重要联系人，提供专属筛选视图。

多维信息：支持社交账号、职位、标签、备注等扩展字段。

3. 技术栈 (Tech Stack)

核心框架：React 18 (Hooks)

构建工具：Vite

样式库：Tailwind CSS v3.4

图标库：Lucide React

包管理：npm

4. 快速开始 (Build & Run)

确保你的环境已安装 Node.js (v16+)。

4.1 安装步骤

# 1. 克隆仓库
git clone [https://github.com/zdnsg/-.git]
cd address-book

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev


4.2 构建部署

# 构建生产环境代码
npm run build


5. 目录结构

address-book/
├── src/
│   ├── App.jsx        # 主应用逻辑（包含所有组件）
│   ├── index.css      # Tailwind 全局样式入口
│   └── main.jsx       # React 入口文件
├── public/            # 静态资源
├── tailwind.config.js # Tailwind 配置
├── postcss.config.js  # PostCSS 配置
└── package.json       # 项目依赖描述


6. 贡献指南 (Contributing)

Fork 本仓库

新建 feature 分支 (git checkout -b feature_xxx)

提交代码 (git commit -m 'feat: Add new feature')

推送分支 (git push origin feature_xxx)

提交 Pull Request

7. 作者 (Authors)

周锦麟 (FZU 832301304) - 核心逻辑与架构

郑丁南 (FZU 832301305) - UI 设计与测试

8. 许可证

本项目采用 MIT 许可证。

> By: zdnsg
>        