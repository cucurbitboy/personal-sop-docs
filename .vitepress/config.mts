import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "Personal SOP Docs",
  description: "我的个人SOP知识库与技术笔记",
  
  // 部署到 Gitee Pages 通常需要设置 base，假设仓库名为 personal-sop-docs
  // 如果是根路径部署则不需要，这里先注释掉，待用户确认仓库名
  // base: '/personal-sop-docs/',

  themeConfig: {
    // 启用本地搜索
    search: {
      provider: 'local'
    },

    nav: [
      { text: '首页', link: '/' },
      { text: 'Agent', link: '/agent/claude-cli' },
      { text: 'Docker', link: '/docker/常用运维脚本' },
      { text: 'Java', link: '/java/java实战' },
      { text: 'macOS', link: '/macos/常见命令速查' },
      { text: 'NestJS', link: '/nestjs/' },
      { text: 'Python', link: '/python/python学习笔记' },
    ],

    sidebar: {
      '/agent/': [
        {
          text: 'Agent',
          items: [
            { text: 'Claude CLI', link: '/agent/claude-cli' },
            { text: 'LangChain', link: '/agent/langchain' },
            { text: '降AI率提示词', link: '/agent/降AI率提示词' }
          ]
        }
      ],
      '/docker/': [
        {
          text: 'Docker',
          items: [
            { text: '常用运维脚本', link: '/docker/常用运维脚本' }
          ]
        }
      ],
      '/iflytek/': [
        {
          text: 'iFlytek',
          items: [
            { text: '医疗架构思考', link: '/iflytek/医疗架构-思考' }
          ]
        }
      ],
      '/java/': [
        {
          text: 'Java',
          items: [
            { text: 'Java实战', link: '/java/java实战' }
          ]
        }
      ],
      '/macos/': [
        {
          text: 'macOS',
          items: [
            { text: '常见命令速查', link: '/macos/常见命令速查' },
            { text: 'yt-dlp音视频下载器', link: '/macos/yt-dlp音视频下载器' }
          ]
        }
      ],
      '/nestjs/': [
        {
          text: 'NestJS',
          items: [
            { text: '概览', link: '/nestjs/' },
            {
              text: '笔记详情',
              collapsed: false,
              items: [
                { text: 'NestJS专题', link: '/nestjs/notes/nestjs专题' },
                { text: '依赖注入', link: '/nestjs/notes/依赖注入' },
                { text: 'TypeORM快速入门', link: '/nestjs/notes/TypeORM快速入门' },
                { text: 'SQL语法知识点', link: '/nestjs/notes/SQL语法知识点整理' },
                { text: 'Elasticsearch', link: '/nestjs/notes/Elasticsearch' },
                { text: 'MongoDB常用API', link: '/nestjs/notes/mongodb常用api' },
                { text: 'JSONB专题', link: '/nestjs/notes/JSONB专题' },
                { text: '索引专题', link: '/nestjs/notes/索引专题' },
                { text: '约束与外键', link: '/nestjs/notes/约束与外键专题' },
                { text: '触发器', link: '/nestjs/notes/触发器专题' }
              ]
            }
          ]
        }
      ],
      '/python/': [
        {
          text: 'Python',
          items: [
            { text: 'Python学习笔记', link: '/python/python学习笔记' },
            { text: 'Python实战笔记', link: '/python/python实战笔记' }
          ]
        }
      ]
    },

    socialLinks: [
      // { icon: 'github', link: 'https://gitee.com/your-username/repo' }
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026'
    }
  }
})
