# 个人开发

个人开发与维护的 Agent 配置、精选技能及通用脚本工具集合。

---

## 📂 仓库结构

```text
skill-selection/
├── README.md                   # 个人开发总索引（本文件）
├── .gitignore
├── agent-configs/              # Agent 配置与行为规范（独立于 Skills）
│   ├── antigravity/            # Google Antigravity 专用
│   │   ├── README.md           # Antigravity 配置与插件分类索引
│   │   └── file-explorer-card/ # 对话内嵌文件直达卡片插件（MCP App + 交付规则）v1.0.0
│   └── codex/                  # OpenAI Codex 专用
│       ├── AGENTS.md           # 全局个人行为规范 v1.2
│       ├── README.md           # 安装、适用范围、验证与回滚说明
│       └── codex-quota-mode/    # Astra medium + Luna medium 全局省额度开关
├── script-tools/               # 通用脚本工具索引
│   ├── README.md
│   └── tg-to-115/              # Telegram -> CloudDrive2 多 115 定向云下载与交互管理面板
└── skills/                     # 技能集合目录
    ├── octopus-statement/      # 八达通详单：截图裁剪、消费提取与 Excel
    ├── task-memory-to-obsdian/ # Task Memory To Obsdian：智能全自动任务归档
    ├── github-tools-collect/    # 通用 Agent 的 GitHub 软件收藏技能
    │   ├── SKILL.md            # 与客户端、账号无关的工作流
    │   ├── README.md           # 安装、配置与使用指南
    │   ├── references/         # 收录规范与数据契约
    │   └── scripts/            # 索引生成与源码摘要校验
    ├── obsidian-整理/           # Obsidian 笔记库智能整理与自动归档技能
    │   ├── SKILL.md            # AI Agent 三阶段核心指令与安全门禁
    │   ├── README.md           # 首次运行引导、三层工作流与质量门禁说明
    │   ├── references/         # 分类模板、Wiki 首页模板与主笔记合并规范
    │   ├── scripts/            # 笔记校验、Wiki 门禁巡检与分层索引重排脚本
    │   └── tests/              # 中文多行 YAML、覆盖度与索引分片回归测试
    ├── 链接转存obs/             # 智能技术网页归档技能
    │   ├── SKILL.md            # AI Agent 指令手册与净化规则说明
    │   ├── README.md           # 本技能详细安装配置与可选 mcp 引导手册
    │   └── scripts/
    │       └── save_to_obsidian.py # 核心驱动脚本
    ├── douyin-xiaohongshu-obsidian-note/ # 抖音/小红书统一转 Obsidian 笔记
    │   ├── SKILL.md            # 双平台分流、取证、保存与清理
    │   ├── README.md           # 详细安装、首次配置与使用指南
    │   ├── agents/             # 可选客户端展示元数据
    │   ├── references/         # 浏览器流程、笔记格式与输入契约
    │   ├── scripts/            # 配置、媒体处理、去重、保存与安全清理
    │   └── tests/              # 中文路径、图像与发布流程测试
    ├── neat-freak/             # 洁癖收尾与项目规范审计技能
    │   ├── SKILL.md            # AI Agent 会话收尾整理与毕业机制指令
    │   └── README.md           # 首次运行引导、WPS 与路径 Clicklink 审计手册
    ├── sales-daily-report-skill-zh-v1/ # 销售日报整理与钉钉排版优化技能
    │   ├── SKILL.md            # AI Agent 日报收集与钉钉排版指令说明
    │   ├── README.md           # 安装配置、环境自检与工作流说明
    │   ├── scripts/
    │   └── tests/
    ├── hk-event-customer-allocation/ # 香港公益义诊活动客户均衡分配技能
    │   ├── SKILL.md            # 核心工作流与交互指令
    │   ├── README.md           # 详细安装、配置、算法与使用指南
    │   ├── agents/             # Agent 展示与调用元数据
    │   ├── references/         # 输入规范与分配方法
    │   ├── scripts/            # 分配、步行路线与 Excel 生成脚本
    │   └── tests/              # 分配引擎自动测试
    ├── video-download-captioner/     # 视频下载与智能字幕压制技能
    │   ├── SKILL.md                  # 核心工作流、ASR 路由与压制规范
    │   ├── README.md                 # 详细安装、配置、工作流与使用指南
    │   ├── agents/                   # Agent 展示元数据
    │   ├── references/               # 字幕工业级规范、ASR 引擎指南与流媒体抓取
    │   └── scripts/                  # 样式初始化与自适应字号压制脚本
    └── 转存至github/            # 动态沙盒式开源工具备份技能
        ├── SKILL.md            # AI Agent 首次Onboarding与沙盒转存指令
        └── README.md           # 首次运行交互自建与沙盒工作流指南
```

---

## 🧭 Agent 配置与行为规范 (Agent Configuration)

本类别收录按 Agent 区分的持久行为规范与配置模板，独立于下方的「精选技能索引」。请按适用 Agent 的说明安装。

| 配置名称 | 适用 Agent | 用途 | 文件与说明 |
| :--- | :--- | :--- | :--- |
| **Codex 全局 AGENTS.md · v1.2** | **OpenAI Codex 专用** | 中文协作、自主执行、批准边界、任务完成与 Windows/Unicode 可靠性规范。 | [规则文件](agent-configs/codex/AGENTS.md) · [安装与使用说明](agent-configs/codex/README.md) |
| **Codex 全局省额度开关 · v1.1** | **OpenAI Codex 专用 Skill** | 开启 Astra/medium + Luna/medium 按需调度；关闭恢复原配置，保留其他改动。 | [安装与开关说明](agent-configs/codex/codex-quota-mode/README.md) · [技能指令](agent-configs/codex/codex-quota-mode/SKILL.md) |
| **文件直达卡片插件 (`file-explorer-card`) · v1.0.0** | **Google Antigravity 专用 Plugin** | 交付本地文件时在对话内嵌交互卡片，支持左键一键点击与鼠标右键菜单：在资源管理器中打开目录并高亮选中文件、系统默认程序直开、侧栏预览与复制路径（零 Token 消耗）。 | [安装与使用说明](agent-configs/antigravity/file-explorer-card/README.md) · [版本记录](agent-configs/antigravity/file-explorer-card/CHANGELOG.md) · [交付规则](agent-configs/antigravity/file-explorer-card/rules/AGENTS.md) |

这是个人配置与插件模板，不是官方预设；其他 Agent 需要单独适配。Codex 配置与 Antigravity 插件请按上方各自的专用说明安装，不沿用下面的技能拷贝路径。

---

## 🛠️ 精选技能索引 (Skills Directory)

| 技能名称 | 核心功能 | 触发场景 | 详细说明 |
| :--- | :--- | :--- | :--- |
| **八达通详单** | 按交通费用补贴或指定边界原像素裁剪截图，排除正数交易后生成居中、可筛选且不冻结表头的 Excel，保留原图并核对金额。 | 八达通消费记录截图裁剪、详单转 Excel。 | [👉 安装与使用指南](skills/octopus-statement/README.md) |
| **Task Memory To Obsdian** | 首次询问并记住 Obsidian 归档路径，后续智能全自动提炼任务上下文、决策、Prompt、代码与避坑经验，完成分类、查重、新增保存及验证；支持通用 Agent 和只读恢复，不改已有笔记。 | 帮我归档到obsdian；恢复任务上下文、查找历史经验。 | [👉 详细配置与使用指南](skills/task-memory-to-obsdian/README.md) |
| **obsidian-整理** | AI 驱动的 Obsidian 笔记归档、知识主笔记编译与健康巡检全流程技能：整理前以 Git 快照兜底（停用单独备份目录），校验通过后归档并清理收件箱原件；支持同对象知识融合、分层索引重排（单索引 ≤ 40 KB）与确定性门禁校验。 | 整理笔记、整理收件箱、整理知识库、提炼笔记、检查知识库。 | [👉 详细配置与使用指南](skills/obsidian-整理/README.md) |
| **链接转存obs** | 智能网页直抓、图片本地化防失效、广告/软文深度语义净化、自动中文归类到待阅收件箱，并自动同步 enquire-mcp 检索缓存。 | 提供 URL 链接并要求转存到 Obsidian 库。 | [👉 详细配置与使用指南](skills/链接转存obs/README.md) |
| **抖音/小红书转笔记** | 一个技能识别抖音单条视频与小红书图文、LIVE、视频链接，提炼为带本地真实图片的 Obsidian Markdown 学习笔记；共用首次路径配置，按平台与来源去重，完成或失败后安全清理视频、音频、转写和候选帧。不采集主页或收藏夹。 | 抖音或小红书转图文笔记、短视频知识提炼、单条链接保存到 Obsidian。 | [👉 详细配置与使用指南](skills/douyin-xiaohongshu-obsidian-note/README.md) |
| **neat-freak** | 自动进行会话收尾整理与脑区物理清理。审计 Windows 路径 clicklinks 规范、WPS 表格排版及 Web UI 设计美学，防止文档规则与代码发生漂移。 | 会话结束收尾、要求同步文档、整理项目、或进行规范审计体检。 | [👉 详细配置与使用指南](skills/neat-freak/README.md) |
| **销售日报整理至钉钉** | 自动收集、整理 and 优化销售团队日报，支持环境自检与引导、请假/离职成员动态配置、人名高亮色彩与格式自定义，并在归档完成后自动将日报追加到本地“日报汇总.md”文件，最后彻底清理临时文件。 | 提交销售人员日报、要求整理日报、查看今日进度或进行配置修改。 | [👉 详细配置与使用指南](skills/sales-daily-report-skill-zh-v1/README.md) |
| **香港活动客户均衡分配** | 按销售小组名单人数、客户类型权重、加权工作量、步行距离与地理聚集度，相对均衡地分配活动附近客户；诊所类客户按 1.5 倍工作量计权，并在确认后生成四页签 Excel。 | 香港公益义诊活动客户分工、销售小组扫街分组、活动附近客户路线规划。 | [👉 详细配置与使用指南](skills/hk-event-customer-allocation/README.md) |
| **GitHub 工具收藏（通用 Agent）** | 将普通软件与实用工具收藏到用户指定仓库，生成中文指南、分类索引和可追溯快照；自带规范与校验脚本，不绑定账号或客户端。 | 收藏 GitHub 软件、更新工具快照、检查收藏库；支持 CLI、API 或连接器。 | [👉 安装与使用指南](skills/github-tools-collect/README.md) |
| **转存至github** | 将网络上第三方工具、Skill 或 MCP 的源码及说明，一键克隆、重构并整合保存到个人的 GitHub 统一工具库中。支持源链接中文自识别与智能翻译分流。 | 用户发送需要克隆、备份或收藏的第三方 AI 工具链接并要求保存到 GitHub 时。 | [👉 详细配置与使用指南](skills/转存至github/README.md) |
| **视频下载与智能字幕压制** | 全自动视频嗅探下载（含 HLS/m3u8 逆向），调度剪映/必剪/Whisper 智能 ASR 识别，方言口语转标准简体书面语精修，并按影视工业级自适应比例（720p 42px / 1080p 60px）压制高清硬/软字幕。 | 视频下载、视频配中文字幕、粤语/方言转字幕、字幕压制或调整字幕大小。 | [👉 详细配置与使用指南](skills/video-download-captioner/README.md) |
| **PikPak 影视极速整理** | 基于 PikPak 官方 API 的 15 并发极速影视整理与广告清理。支持番号智能识别、女优中文化、防覆盖保全、博彩广告强拦截与无损回收站清理。 | PikPak整理、整理网盘、清理网盘广告、按演员归档、PikPak一键整理。 | [👉 详细配置与使用指南](skills/pikpak-video-organizer/README.md) |
| **商业活动复盘长网页** | 制作面向企业高管/老板汇报的线下推介会、会销签约会、招商巡回自适应长网页 HTML 报告（非 PPT 幻灯片），采用 XKONG 科技深蓝视觉与微软雅黑，包含高管看板、战略定性、婉转客户抗拒点分析、宏观中后台协同诉求，支持现场实拍照片纯净 Base64 内嵌（免外链断网秒开）。 | 商业活动复盘、推介会复盘、会销总结长网页、向老板汇报活动战果、制作复盘 HTML。 | [👉 详细配置与使用指南](skills/event-retrospective-report/README.md) |

*(未来新增的 Skill 或 MCP 服务将持续罗列于上表中，并对应放置于 `skills/` 子目录下。)*

---

## 🧰 脚本工具 (Script Tools)

本类别收录通用独立脚本、自动化运维与便捷批处理工具，可脱离 Agent 环境在 Linux/Windows 物理机或服务器上独立执行，亦可在后台常驻守护。详细分类亦可直接查看[脚本工具目录](script-tools/README.md)。

| 工具名称 | 核心功能 | 触发场景 | 详细说明 |
| :--- | :--- | :--- | :--- |
| **TG -> 115 定向云下载 (`tg-to-115`)** | 监听 Telegram 资源频道，按出演者多语言别名白名单过滤；支持多频道独立断点续传、真实消息结构探测、跨盘秒传归并（快捷键 `m`），通过 CloudDrive2 gRPC 自动轮转多 115 账号执行纯云端离线下载，零本地带宽与磁盘消耗。 | Telegram 资源自动转存 115、多 115 账号配额轮转、跨云盘自动归并、频道消息结构兼容性测试。 | [👉 安装与使用指南](script-tools/tg-to-115/README.md) |
| **PikPak 影视极速整理** | 基于 PikPak 官方 API 的 15 并发极速影视整理与广告清理。支持番号智能识别（含 FC2/长番号兼容）、女优名中文化、版本后缀保留、冲突智能防覆盖、广告特征词强拦截、以及旧目录清空与垃圾文件安全移入云端回收站。 | PikPak 网盘极速整理、博彩/宣传垃圾短片清理、按演员建立目录并重命名归档。 | [👉 详细配置与使用指南](skills/pikpak-video-organizer/README.md) |

*(未来新增的独立脚本与运维工具将持续罗列于上表中，并对应放置于 `script-tools/` 子目录下。)*

---

## ⚙️ 技能安装与使用说明

以下仅适用于 Skills；Codex 全局规则与 Antigravity 专用插件请查看上方「Agent 配置与行为规范」中的对应说明。

1. **技能拷贝**：
   从本仓库的 `skills/` 目录下将您需要的技能文件夹，复制到您 AI 客户端的全局配置目录中：
   * **全局技能路径**：`%USERPROFILE%/.gemini/config/skills/` (对于 Gemini/Antigravity 客户端)
   * **项目级路径**：您当前开发项目根目录下的 `.agents/skills/` 目录中。
2. **首次运行引导 (Onboarding)**：
   各技能会按各自说明检查依赖与首次路径配置；是否需要安装依赖、是否能自动安装，以技能文档及当前客户端权限为准。抖音/小红书统一转笔记不会自动更改全局环境，会先询问笔记与图片目录并保存独立的本机配置。

---

## Obsidian 整理技能更新

`obsidian-整理` 现采用安全的两阶段确认与 Git 快照单点归档流程：先输出待处理清单与原件快照清理方案，仅在用户明确确认后写入。整理前先为收件箱原件建立或确认 Git 快照（不再创建或移入 `03 已整理` 等单独备份目录）；加工版先写入同目录临时文件，通过 UTF-8、YAML、必填字段、别名和正文完整性校验后原子提交，确认加工版可读取且原件已有 Git 快照后才清理收件箱原件。

Wiki 首页使用原生 Obsidian Markdown 工作台：展示可追溯的资产统计、工作台入口、最近动态与健康状态；不依赖 CSS、主题或第三方插件，缺失数据会明确显示而不会编造。

2026-09-07：新增 [Wiki 内容质量门禁](skills/obsidian-整理/README.md#内容质量门禁2026-09-07) 与 Windows/Linux 回归测试。按原文路径唯一映射核验覆盖，拦截占位摘要、元数据遗漏、解析失败和重复来源；“有页面”不再等同于“编译完成”。只读巡检不写文件，用户确认后才修复并刷新首页、索引和日志。自动检查不替代语义复核和事实核验。

