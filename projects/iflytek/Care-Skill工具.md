---
firstRecorded: 2026-11-23
---

# Care Skill 工具

```zsh
curl -fsSL http://172.29.192.142:9000/care-skill/install.sh | bash
care-skill install xiaoyi_api_generator_skill
```

```bash
.../ai-native-zhenGrowSysytem dev-1.0-plan > care-skill --help
care-skill - Care Dev 技能市场安装工具

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
核心功能
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  🔍 搜索技能
     care-skill find [关键词]
     示例: npx care-skill find review

  📦 安装技能
     care-skill install [技能名[@版本]]
     示例: npx care-skill install code-review
     示例: npx care-skill install code-review@1.2.0

  📋 查看已安装
     care-skill ls
     示例: npx care-skill ls

  🗑️  删除技能
     care-skill rm [目录名]
     示例: npx care-skill rm my-skill
     示例: npx care-skill rm              # 交互式选择（↑↓ 移动，空格选择，回车确认）

  📤 上传技能
     care-skill upload <压缩包路径>
     示例: npx care-skill upload ./my-skill.zip

  🔄 更新工具
     care-skill update
     示例: npx care-skill update --check

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
常用选项
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  --target claude|codex|both   指定安装目标 (默认: both)
  --force                       强制覆盖已存在的技能
  --local                       使用本地开发环境
  --check                       仅检查更新，不执行安装

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
命令别名
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  search → find    |    list → ls    |    remove → rm




```
