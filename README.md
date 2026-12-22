# 密码与计算：个人主页与学习笔记

一个适用于 GitHub Pages 的轻量 Jekyll 站点。页面模板与 Markdown 内容分开；新增文章通常只需要复制 `NOTE_TEMPLATE.md`，填写元数据并写正文。

## 内容结构

- `_notes/`：每篇笔记一个 Markdown 文件，带标题、日期、标签和摘要。
- `index.html`：个人主页与最近更新。
- `notes.html`：可搜索、可按标签筛选的笔记目录。
- `projects.md`：代码实验与相关仓库入口。
- `about.md`：个人简介与站点说明。
- `assets/`：统一样式与少量筛选交互。

## 新增笔记

1. 复制根目录的 `NOTE_TEMPLATE.md` 到 `_notes/`，文件名使用小写英文和连字符。
2. 填写 front matter 的 `title`、`date`、`tags`、`summary`。
3. 需要展示代码时使用 fenced code block，例如 ```` ```python ````；公式使用 `$...$` 或 `$$...$$`。
4. 在“参考资料”中注明论文、教材或原始博客；代码实验可以链接到单独的仓库或 `examples/` 目录。
5. 推送到默认分支后，GitHub Actions 会构建并发布 Pages。

## 发布

仓库需要名为 `handsomeeng.github.io`，并在 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。工作流位于 `.github/workflows/pages.yml`。

笔记是公开网站内容。发布前请确认没有课程受限材料、他人博客原文、密钥或不应公开的个人信息；外部资料请用自己的话整理并标注来源。


