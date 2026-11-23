# AI 开发流程与终端摘录

UED:
基于 @pm/epic/E01-management/F02-actor-management/US01-actor-crud.md，
使用 pencil MCP 生成界面原型设计；
使用 @.claude/skills/medic-style/references/mediui-foundation.md 主题配色

基于 @pm/epic/E01-management/F02-actor-management/US01-actor-crud.md，
使用 pencil MCP 生成以下页面：
1. 演员列表页（含搜索、分页、新建/编辑/删除操作）
2. 演员详情页（基本信息 + 参演影片列表）
3. 对话框合集（新建演员、编辑演员、删除确认）
使用 @.claude/skills/medic-style/references/mediui-foundation.md 主题配色

open code

Ghostty 是一款快速、功能丰富且跨平台的终端模拟器，它采用平台原生 UI 和 GPU 加速。
<!-- 配置路径，command+shift+，reloade config -->
$HOME/Library/Application\ Support/com.mitchellh.ghostty/config.ghostty

Cmd + D → 左右添加屏幕（最常用！左边Claude写代码，右边debug）
Cmd + Shift + D 垂直分屏
切换分屏：快捷键：Cmd + [ / Cmd + ]
Cmd + Shift + Enter → 一键放大当前屏幕（看Claude长输出超爽，再按恢复）
Cmd + W → 关闭当前屏幕
Cmd + Shift + , → 重载配置（改完主题或分屏后一定要按！）
Cmd + Q → 完全退出Ghostty（重启推荐用这个）

场景1：Claude Code编程

## 打开Ghostty，分屏布局 Cmd + D

## 右侧分屏 Cmd + Shift + D  # 下方分屏

## 左上：运行Claude Code claude-code

## 右上：查看文件 vim src/main.py

## 下方：运行测试 pytest tests/

### 术语介绍

```text
TODO = “这里以后要写”
TBD = “这里的方案以后再定”

```
