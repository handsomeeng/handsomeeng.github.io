(() => {
  'use strict';

  const website = 'https://handsomeeng.github.io';
  const help = document.getElementById('welcome');
  const progress = document.getElementById('progress');
  const message = document.getElementById('message');
  const guideKey = 'handsomeeng.writer.guide-seen';
  const version = '5.27.1';
  const digest = 'sha384-M8FwC+wUBD+LivZorHB9tQl1rUjA7zTathvBXVtwosATHUvOpNeD/Nsf37RsCPtl';

  function collection(isPost) {
    const label = isPost ? '文章' : '笔记';
    return {
      name: isPost ? 'posts' : 'notes',
      label,
      label_singular: label,
      icon: isPost ? 'article' : 'edit_note',
      folder: isPost ? '_posts' : '_notes',
      extension: 'md',
      format: 'frontmatter',
      create: true,
      slug: isPost ? "{{date | date('YYYY-MM-DD')}}-{{slug}}" : '{{slug}}',
      summary: "{{title}} · {{date | date('YYYY-MM-DD')}}",
      description: '草稿自动保存在这个浏览器。点击「保存并发布」后，博客会自动更新。',
      fields: [
        { name: 'title', label: '标题', widget: 'string' },
        {
          name: 'date', label: '日期', widget: 'datetime', type: 'date',
          format: 'YYYY-MM-DD', default: '{{now}}'
        },
        { name: 'summary', label: '摘要', widget: 'text', required: false, hint: '显示在首页和列表中。' },
        ...(isPost ? [
          { name: 'categories', label: '分类', widget: 'list', default: ['随笔'], required: false }
        ] : []),
        { name: 'tags', label: '标签', widget: 'list', required: false, hint: '输入标签后按回车确认。' },
        {
          name: 'body', label: '正文', widget: 'markdown',
          modes: isPost ? ['rich_text', 'raw'] : ['raw', 'rich_text'],
          math: true, sanitize_preview: true,
          hint: '可切换 Markdown 和富文本。粘贴截图或拖入图片，发布时一并上传。'
        },
        ...(!isPost ? [
          { name: 'series', label: '系列', widget: 'string', required: false },
          { name: 'code_url', label: '配套代码链接', widget: 'string', required: false, pattern: ['^https://[^\\s]+$', '请输入完整的 HTTPS 链接'] }
        ] : []),
        {
          name: 'references', label: isPost ? '延伸阅读' : '参考资料', widget: 'list',
          required: false, collapsed: true, summary: '{{fields.title}}',
          fields: [
            { name: 'title', label: '名称', widget: 'string' },
            { name: 'url', label: '链接', widget: 'string', pattern: ['^(https?://|/(?!/))[^\\s]+$', '请输入网页链接或以 / 开头的站内路径'] }
          ]
        },
        { name: 'permalink', label: '固定网址', widget: 'string', required: false,
          hint: '通常留空，系统会自动生成网址。修改已有网址会影响旧链接。' }
      ]
    };
  }

  const config = {
    load_config_file: false,
    backend: {
      name: 'github', repo: 'handsomeeng/handsomeeng.github.io', branch: 'main',
      auth_methods: ['token'], prompt_commit_messages: false, skip_ci: false
    },
    locale: 'zh-CN',
    site_url: website,
    app_title: 'handsomeeng · 写作台',
    logo: { src: '/assets/favicon.svg' },
    theme: {
      colors: {
        accent: { light: '#087566', dark: '#79dac4' },
        neutral: '#506863',
        background: { light: '#f6f7f2', dark: '#132322' }
      },
      border_radius: 8
    },
    editor: { preview: true, assistant: false },
    publish_mode: 'simple',
    media_folder: 'assets/images',
    public_folder: '/assets/images',
    output: { omit_empty_optional_fields: true },
    slug: { encoding: 'unicode', clean_accents: false, sanitize_replacement: '-' },
    collections: [collection(true), collection(false)]
  };

  // Keep the primary and fallback distributions on the same verified release.
  function loadScript(origin) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.crossOrigin = 'anonymous';
      script.integrity = digest;
      script.async = false;
      script.src = origin + '/@sveltia/cms@' + version + '/dist/sveltia-cms.js';
      script.onload = () => window.CMS ? resolve() : reject(new Error('CMS unavailable'));
      script.onerror = () => { script.remove(); reject(new Error('CMS download failed')); };
      document.head.appendChild(script);
    });
  }

  async function start() {
    help.hidden = true;
    progress.hidden = false;
    if (location.search) history.replaceState(null, '', location.pathname + location.hash);
    window.CMS_MANUAL_INIT = true;
    const slow = setTimeout(() => { message.textContent = '编辑器加载较慢，请稍候…'; }, 9000);
    try {
      await loadScript('https://unpkg.com').catch(() => loadScript('https://cdn.jsdelivr.net/npm'));
      window.CMS.registerPreviewStyle('/admin/preview.css');
      await window.CMS.init({ config });
      try { localStorage.setItem(guideKey, '1'); } catch {}
      progress.remove();
      help.remove();
    } catch {
      message.textContent = '编辑器加载失败，请检查网络连接后重试。';
      document.getElementById('retry').hidden = false;
    } finally {
      clearTimeout(slow);
    }
  }

  document.getElementById('enter').addEventListener('click', start, { once: true });
  let returning = false;
  try { returning = localStorage.getItem(guideKey) === '1'; } catch {}
  if (!new URLSearchParams(location.search).has('guide') && (returning || location.hash.startsWith('#/'))) start();
})();
