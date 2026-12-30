# handsomeeng · 个人博客

一个适用于 GitHub Pages 的轻量 Jekyll 个人博客。内容主题不设限，文章、笔记和项目记录分开归档，全部使用 Markdown 编写。

## 内容结构

- `_posts/`：适合连续阅读的文章，使用 Jekyll 的日期文件名。
- `_notes/`：短记录、专题笔记和以后需要快速查阅的内容。
- `index.html`：个人首页和最近文章、笔记。
- `journal.html`：可搜索、可按主题筛选的文章目录。
- `notes.html`：可搜索、可按标签筛选的笔记目录。
- `projects.md`：项目与小作品索引。
- `about.md`：关于页面。
- `assets/`：统一样式和归档筛选交互。

## 直接在浏览器写作

从博客页脚点「写作」，也可以收藏 [写作台](https://handsomeeng.github.io/admin/)。[首次登录说明](https://handsomeeng.github.io/admin/?guide) 随时可重新查看。

1. 创建一个 GitHub 精细权限令牌，选择 Only select repositories，仅勾选 `handsomeeng.github.io`，给 Contents 读写权限。令牌只粘贴到写作台的「使用访问令牌登录」框中。
2. 选「文章」或「笔记」，新建或打开原有内容。文章默认富文本，笔记默认 Markdown，两种编辑模式都能切换。写作台自动处理文件名和日期。
3. 在正文粘贴截图、拖入图片或从媒体库选择。发布时图片存放在 `assets/images/`，引用对应的站内网址。目录筛选项随分类和标签更新。
4. 预览标题、正文和图片。等待自动备份后即可离开，未发布的草稿仅保存在当前浏览器，不会同步到另一台设备。点「保存并发布」会提交到公开仓库的 `main` 分支，可在 [Actions](https://github.com/handsomeeng/handsomeeng.github.io/actions) 看发布进度。

写作台会在此浏览器保存登录状态。令牌到期时生成新令牌并重新登录即可。再用本地副本写作前，请先同步远端更新。

## 通过 Markdown 文件写作

文章：复制 `POST_TEMPLATE.md` 到 `_posts/`，文件名使用 `YYYY-MM-DD-short-title.md`，再填写标题、分类、标签和正文。

笔记：复制 `NOTE_TEMPLATE.md` 到 `_notes/`，文件名使用小写英文和连字符，再补充标题、日期、标签和摘要。

项目：在 `projects.md` 中增加项目卡片，写清目标、过程和相关链接。

推送到 `main` 后，GitHub Actions 会构建并发布 Pages。

## 发布

仓库需要名为 `handsomeeng.github.io`，并在 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。工作流位于 `.github/workflows/pages.yml`。

站点是公开内容。发布前检查个人信息、密钥和引用材料；外部资料请用自己的话整理并标注来源。

## 图片和公式

把图片放进仓库的 `assets/images/`，在 Markdown 中使用站点路径，例如：

```markdown
![图片说明](/assets/images/example.png)
```

Typora 的电脑绝对路径无法在 GitHub Pages 上访问。可以在 Typora 的图像设置中将插入图片复制到仓库内的资源目录。

本站使用 Jekyll 的 Kramdown。行内公式写成 `$$a^2+b^2$$`，独立公式用单独两行的 `$$` 包围，公式前后留空行。
