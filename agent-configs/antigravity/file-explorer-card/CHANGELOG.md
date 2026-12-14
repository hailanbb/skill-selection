# Changelog · 文件直达卡片 (`file-explorer-card`)

本项目采用 [语义化版本 (SemVer)](https://semver.org/lang/zh-CN/) 管理插件规范与编译产物。

## [1.0.0] - 2026-12-14

### 新增 (Added)
- **对话内嵌交互式文件卡片（MCP App `ui://file-explorer-card/card.html`）**：
  - 支持单文件与多文件合并渲染，按文件扩展名（`XLSX`、`DOCX`、`PPTX`、`HTML`、`PDF`、`MD`、图片、压缩包等）自动匹配高辨识度类型徽章与体积显示。
  - 自动同步 Antigravity 宿主明暗主题与语义 CSS 变量（`applyDocumentTheme` / `applyHostStyleVariables`）。
- **三种零延迟直达交互（不触发新一轮 AI 对话、零 Token 消耗）**：
  - **左键按钮直达**：`📂 打开目录`（调起资源管理器并自动高亮选中目标文件）、`↗ 打开文件`（调用操作系统默认关联应用直接打开）、`📋 复制路径`（无 BOM UTF-16LE 直写 Windows 系统剪贴板）。
  - **自定义鼠标右键菜单**：在卡片行单击右键可打开完整操作菜单（定位文件、默认程序打开、右侧栏内置预览 `com.google.antigravity/toggle-aux-pane`、复制完整路径、复制所在目录路径）。
  - **双击直达**：双击卡片非按钮区域直接打开所在文件夹并选中文件。
- **工具可见性隔离与内置交付规则**：
  - 仅向模型暴露唯一 Eager 工具 `show_file_card`，其余 3 个系统动作工具（`app_reveal_in_explorer`、`app_open_default`、`app_copy_path`）设为 `visibility: ["app"]`，不占用模型工具上下文。
  - 内置 `rules/AGENTS.md` 自动引导 Agent 在正式交付本地成果文件时合并单次调用展示卡片。
- **开箱即用预编译包与离线自检脚本**：
  - 随附 `dist/mcp-server.mjs` 与 `dist/card.html` 单文件预编译产物，复制即用，无需在目标机执行 `npm install`。
  - 提供零外部依赖的 `scripts/verify.mjs` 原生 stdio JSON-RPC 冒烟校验脚本。
