# Antigravity 专用 · 文件直达卡片插件 (`file-explorer-card`) v1.0.0

**Google Antigravity 专用本地 Plugin（MCP App + 自动交付规则）**，属于「Agent 配置与行为规范」，版本 **1.0.0**，更新于 **2026-12-14**。解决聊天正文蓝色文件超链接无法直接右键在资源管理器中定位目录的痛点。

[版本记录](CHANGELOG.md) · [插件清单](plugin.json) · [自动交付规则](rules/AGENTS.md) · [返回仓库首页](../../../README.md)

---

## 分类与适用范围

本插件存放在 `agent-configs/antigravity/file-explorer-card/`，打包了 **MCP App 交互界面（SEP-1865 `ui://` 资源）+ 本地系统调用服务 + 持久交付规则（`rules/AGENTS.md`）**。它依赖 Antigravity 的插件装载器与 MCP Apps 宿主桥接协议，不属于通用 `SKILL.md` 技能，因此不放入 `skills/` 目录。

- **适用客户端**：Google Antigravity Desktop 2.0 / Antigravity IDE（需本机 `PATH` 中具备 **Node.js 20+**）。
- **操作系统支持**：重点针对 **Windows**（含中文、空格、全角括号路径与无 BOM UTF-16LE 剪贴板）深度适配与实测；同时兼容 macOS（`open -R` / `pbcopy`）与 Linux（`xdg-open` / `xclip`）基础命令。
- **能力边界说明**：Antigravity 插件沙箱无法篡改原生聊天 Markdown 文本链接的宿主右键菜单；本插件通过在 Agent 交付成果文件时在对话流内嵌一张紧凑型文件卡片，在卡片内提供一键按钮与完整的自定义右键菜单。

---

## 核心功能与交互体验

1. **零对话延迟、零 Token 消耗**：点击卡片上的任何按钮或右键菜单项，均由前端通过 `app.callServerTool()` 直接回调本地插件进程，不会向聊天发送消息，无需等待模型响应。
2. **三种操作方式随手可用**：

   | 交互方式 | 支持动作 | 说明 |
   | :--- | :--- | :--- |
   | **左键快捷按钮** | `📂 打开目录` · `↗ 打开文件` · `📋 复制路径` | `打开目录` 调用 `explorer.exe /select,"<路径>"` 自动高亮选中该文件；`打开文件` 直接调起本地 Excel / Word / 浏览器等默认程序 |
   | **鼠标右键菜单** | 在卡片行任意位置**单击右键** | 包含：在资源管理器中显示、用系统默认程序打开、在右侧预览窗格中查看（`toggle-aux-pane`）、复制完整路径、复制所在目录路径 |
   | **鼠标左键双击** | **双击**卡片文件信息区域 | 直接打开文件所在目录并高亮选中文件 |

3. **上下文零污染设计**：
   - 模型侧仅可见 1 个轻量 Eager 工具 `show_file_card`；底层系统调用工具（`app_reveal_in_explorer`、`app_open_default`、`app_copy_path`）均声明为 `visibility: ["app"]`，对大模型完全隐藏。
   - 配套 `rules/AGENTS.md` 约束 Agent 仅在正式交付新建/修改的本地成果文件时合并调用 1 次卡片，不在常规代码阅读或临时脚本步骤刷屏。

---

## 目录结构

```text
file-explorer-card/
├── plugin.json             # Antigravity 插件元数据清单 (v1.0.0)
├── mcp_config.json         # MCP Server 启动配置 (${PLUGIN_ROOT}/dist/mcp-server.mjs)
├── rules/
│   └── AGENTS.md           # 插件启用时自动生效的交付卡片触发规则
├── assets/
│   └── logo.svg            # 插件透明底方形矢量图标
├── dist/                   # 预编译单文件产物（开箱即用，无需 npm install）
│   ├── mcp-server.mjs      # 独立打包的 Node.js MCP 服务端
│   └── card.html           # 独立打包的单文件内联 MCP App 前端
├── src/                    # 源码目录（供审计与二次定制）
│   ├── app-entry.mjs       # 前端交互卡片、主题同步与自定义右键菜单
│   └── server-entry.mjs    # MCP 资源注册与本地文件管理器/剪贴板桥接
├── scripts/
│   ├── build.mjs           # esbuild 单文件构建脚本
│   └── verify.mjs          # 零依赖 stdio JSON-RPC 协议冒烟自检脚本
├── package.json            # 开发构建依赖声明
├── CHANGELOG.md            # 版本演进记录
└── README.md               # 本说明文档
```

---

## 安装与启用（开箱即用）

本目录已包含预编译好的 `dist/mcp-server.mjs`，**安装时无需执行 `npm install`**。

1. 确保本机终端可执行 `node -v`（版本 `>= 20`）。
2. 将整个 **`file-explorer-card` 文件夹**复制到 Antigravity 全局插件目录：

   | 操作系统 | 全局插件安装目标路径 |
   | :--- | :--- |
   | **Windows** | `%USERPROFILE%\.gemini\config\plugins\file-explorer-card` |
   | **macOS / Linux** | `~/.gemini/config/plugins/file-explorer-card` |

   Windows PowerShell 一键复制命令示例（在仓库根目录执行）：
   ```powershell
   Copy-Item -Recurse -Force ".\agent-configs\antigravity\file-explorer-card" "$env:USERPROFILE\.gemini\config\plugins\file-explorer-card"
   ```

3. **热加载生效**：Antigravity 会自动发现 `plugins/` 下的新插件并在下一轮对话挂载工具，无需重启客户端。你也可以在客户端的 **Customizations -> Plugins** 页面（或通过对话内链接 `customization://file-explorer-card`）查看状态与随时开关。

---

## 首次使用检查与离线校验

1. **命令行协议自检（可选，零外部依赖）**：
   在插件目录直接运行内置冒烟测试脚本，核验 MCP 握手、4 个工具元数据、`ui://` 资源 MIME 类型及路径解析：
   ```powershell
   node scripts/verify.mjs
   ```
   看到 `SMOKE VERIFY PASS` 即表示本地 Node 运行时与编译产物工作正常。

2. **对话内实测**：
   在新一轮对话中发送：“为当前目录的某个文件显示文件直达卡片”（或让 Agent 生成任意 Excel / HTML 文件），即可在回复下方看到内嵌文件卡片，测试左键点击 `📂 打开目录` 与鼠标右键菜单。

---

## 二次开发与重新构建

如需修改卡片 UI 样式或扩展右键菜单项（源码位于 `src/app-entry.mjs`、`src/server-entry.mjs` 与 `scripts/build.mjs`）：

```powershell
npm.cmd install
npm.cmd run build
npm.cmd run verify
```

重新编译后会覆盖更新 `dist/mcp-server.mjs` 与 `dist/card.html`。若 MCP 服务已在后台运行，可在 Antigravity 的 **MCP Servers** 设置页点击重启对应服务以加载新二进制。

---

## 停用、更新与卸载

- **临时停用**：在 Antigravity 插件管理页将 **文件直达卡片 (`file-explorer-card`)** 拨至关闭状态，内置规则与 MCP 服务会同步停用，无需删除文件。
- **版本更新**：拉取本仓库最新提交后，重新复制覆盖 `%USERPROFILE%\.gemini\config\plugins\file-explorer-card` 并在 MCP Servers 页面刷新一次即可。
- **彻底卸载**：在插件管理页点击卸载，或直接删除 `%USERPROFILE%\.gemini\config\plugins\file-explorer-card` 目录。
