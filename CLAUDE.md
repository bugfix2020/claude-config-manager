# Claude Config Manager

VS Code 扩展：将 VS Code Settings Sync 中的 `claudeConfig.*` 配置生成为 Claude Code 可识别的本地文件。

## 技术栈

| 组件 | 技术 |
|------|------|
| Extension Host | TypeScript, VS Code API, Node.js |
| Webview UI | React 19, Vite 8, Ant Design 6, @ant-design/pro-components |
| 构建 | tsc (extension) + Vite (webview) → vsce package |
| 包管理 | pnpm |

## 目录结构

```
claude-config-manager/
├─ package.json                 # 扩展清单、命令、配置 schema
├─ tsconfig.json                # TypeScript 配置（排除 src/webview）
├─ vite.webview.config.ts       # Vite 构建 webview 配置
├─ src/
│  ├─ extension.ts              # 入口：activate/deactivate
│  ├─ commands.ts               # claudeConfigManager.* 命令注册
│  ├─ statusBar.ts              # 状态栏 $(robot) CCM
│  ├─ output.ts                 # OutputChannel 日志
│  ├─ config.ts                 # 旧版配置读取
│  ├─ types.ts                  # 旧版类型定义
│  ├─ materializer.ts           # 旧版生成引擎（支持 projectProfile）
│  ├─ renderer.ts               # 旧版渲染/匹配逻辑
│  ├─ git.ts                    # 旧版 git 信息获取
│  ├─ fs-utils.ts               # 文件系统工具
│  ├─ validate.ts               # 配置校验 + secret 检测
│  ├─ shared/
│  │  ├─ types.ts               # Webview 共享类型（InstructionItem, BranchRuleItem, HookItem, ClaudeConfigState）
│  │  └─ protocol.ts            # Webview ↔ Extension 消息协议
│  ├─ services/
│  │  ├─ settingsService.ts     # Settings 读写（ConfigurationTarget.Global）
│  │  ├─ workspaceService.ts    # 工作区根目录、git 分支
│  │  ├─ materializeService.ts  # 新版生成引擎（React 面板使用）
│  │  └─ fileOpenService.ts     # 打开 CLAUDE.local.md
│  ├─ panel/
│  │  ├─ ConfigPanel.ts         # WebviewPanel 管理（单例）
│  │  ├─ webviewHtml.ts         # HTML 加载 + CSP + nonce
│  │  └─ nonce.ts               # 随机 nonce 生成
│  └─ webview/
│     ├─ index.html             # React 入口 HTML
│     ├─ main.tsx               # ReactDOM.createRoot
│     ├─ App.tsx                # 根组件：状态管理 + 主题检测
│     ├─ vscodeApi.ts           # acquireVsCodeApi 封装
│     ├─ styles.css             # 全局样式（VS Code CSS 变量）
│     └─ components/
│        ├─ AppShell.tsx        # 布局壳：Header + Tabs
│        ├─ Dashboard.tsx       # 仪表盘：统计卡片 + 工作区状态
│        ├─ GlobalInstructions.tsx  # 全局指令 CRUD（ProTable + ModalForm）
│        ├─ BranchRules.tsx     # 分支规则 CRUD
│        ├─ HooksPanel.tsx      # Hooks CRUD（支持 command/http/prompt）
│        └─ GeneratedPreview.tsx # 生成文件预览
├─ webview-dist/                # Vite 构建产物（.vsix 包含）
├─ out/                         # tsc 编译产物
└─ docs/assets/                 # 文档图片
```

## 架构：两套实现

### 旧版路径（CLI 命令使用）
`extension.ts` → `config.ts` → `materializer.ts` → `renderer.ts` → `git.ts`
- 支持 projectProfile 匹配（rootName / remoteContains）
- 支持 branchRule 按分支通配符匹配
- 合并已有 `settings.local.json`（不覆盖手动添加的内容）
- 优先级排序：升序（数字越小越优先）

### 新版路径（React 面板使用）
`commands.ts` / `ConfigPanel.ts` → `services/*.ts`
- 不支持 projectProfile（MVP）
- 不合并已有 settings.local.json
- 优先级排序：降序（数字越大越优先）
- 使用 `shared/types.ts` 中的类型

## Webview ↔ Extension 消息协议

**Webview → Extension（`WebviewToExtensionMessage`）：**
| type | 作用 |
|------|------|
| `webviewReady` | 面板就绪，请求初始状态 |
| `getState` | 请求最新状态 |
| `saveGlobalInstructions` | 保存全局指令数组 |
| `saveBranchRules` | 保存分支规则数组 |
| `saveHooks` | 保存 hooks 数组 |
| `syncNow` | 触发生成本地文件 |
| `openSettings` | 打开 VS Code Settings |
| `openLocalClaudeFile` | 打开 CLAUDE.local.md |
| `showLogs` | 显示 OutputChannel |

**Extension → Webview（`ExtensionToWebviewMessage`）：**
| type | 作用 |
|------|------|
| `state` | 推送完整 ClaudeConfigState |
| `operationResult` | 操作结果（ok + message） |
| `syncStarted` | 同步开始 |
| `syncFinished` | 同步结束（ok + message） |

## 关键实现细节

### Settings 写入
- 使用 `ConfigurationTarget.Global`（User Settings），不写 Workspace Settings
- 确保配置走 VS Code Settings Sync，不污染团队仓库

### 生成文件
| 文件 | 作用 |
|------|------|
| `CLAUDE.local.md` | 入口，@ 导入其他文件 |
| `.claude/.local/instructions.md` | 全局指令内容 |
| `.claude/.local/branch-rules.md` | 分支规则内容 |
| `.claude/settings.local.json` | hooks（含 type/matcher/command/url/prompt/platforms） |
| `.git/info/exclude` | 排除个人文件（不修改团队 .gitignore） |

### Hooks 输出格式
```json
{
  "hooks": [
    {
      "id": "...",
      "event": "Stop",
      "type": "command",
      "enabled": true,
      "command": "...",
      "matcher": "...",
      "platforms": ["win32"]
    }
  ]
}
```
- `type` 是必填字段（command / http / prompt）
- `matcher` 仅在非空时输出
- `command` / `url` / `prompt` 按 type 输出对应字段
- `platform` 为 "all" 时不输出 `platforms`

### 主题检测
`App.tsx` 中 `detectDarkMode()` 检测逻辑：
1. body class：`vscode-dark` / `vscode-light` / `vscode-high-contrast`
2. CSS 变量 `--vscode-editor-background` 亮度计算
3. `MutationObserver` 实时监听主题切换
4. 深色 → `theme.darkAlgorithm`，浅色 → `theme.defaultAlgorithm`

### Webview 安全
- CSP：`default-src 'none'`，脚本需 nonce，样式允许 `'unsafe-inline'`
- `localResourceRoots` 限制为 `webview-dist/`
- 所有资源路径经 `webview.asWebviewUri()` 转换
- `retainContextWhenHidden: true` 保持面板状态

## 构建命令

```bash
pnpm install                    # 安装依赖
npm run compile                 # tsc 编译 extension → out/
npm run build:webview           # Vite 构建 webview → webview-dist/
npm run build                   # build:webview + compile
npm run package                 # build + vsce package → .vsix
```

## 状态栏入口

右下角 `$(robot) CCM`，点击弹出 QuickPick：
1. Open Manager Panel → 打开 React 面板
2. Sync Local Claude Config → 生成本地文件
3. Open VS Code Settings → 打开设置页搜索 claudeConfig
4. Open CLAUDE.local.md → 打开个人配置入口
5. Show Output Logs → 显示日志

## 注意事项

- `src/webview/` 被 tsconfig.json 排除，由 Vite 独立构建
- `shared/` 目录的类型同时被 extension 和 webview 引用
- 旧版 `materializer.ts` 和新版 `services/materializeService.ts` 并存，CLI 命令走旧版，React 面板走新版
- `.gitignore` 排除 `node_modules/`、`out/`、`webview-dist/`、`*.vsix`、个人生成文件
- `webview-dist/` 不在 `.gitignore` 中（需要提交，VSIX 打包需要）
