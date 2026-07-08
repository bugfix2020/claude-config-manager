# Claude Config Manager

一个 VS Code 扩展，用于将个人 Claude Code 配置存储在 VS Code User Settings 中，通过 VS Code Settings Sync 实现跨设备同步。

## 功能简介

本扩展会将 VS Code Settings 中的 `claudeConfig.*` 配置生成为 Claude Code 可识别的本地文件：

- `CLAUDE.local.md` - 个人配置入口文件
- `.claude/.local/index.md` - 索引文件
- `.claude/.local/instructions.md` - 个人指令内容
- `.claude/.local/branch-rules.md` - 分支规则
- `.claude/settings.local.json` - Claude settings（hooks、permissions、env）

这些文件是个人本地文件，**不会提交到 git**。

---

## 安装方式

### 方式一：本地开发调试（推荐开发者）

#### 1. 准备环境

```bash
# 确保已安装 Node.js >= 18
node --version

# 确保已安装 VS Code
code --version
```

#### 2. 克隆项目并安装依赖

```bash
cd ~/Desktop/wwwroot/claude-config-manager
npm install
```

#### 3. 编译项目

```bash
npm run compile
```

编译成功后会生成 `out/` 目录，无 TypeScript 错误。

#### 4. 启动调试

1. 用 VS Code 打开项目目录：

   ```bash
   code ~/Desktop/wwwroot/claude-config-manager
   ```

2. 按 `F5` 启动 Extension Development Host
   - **Windows/Linux**: `F5`
   - **Mac**: `F5`

3. 会弹出一个新的 VS Code 窗口（标题显示 `[Extension Development Host]`）

#### 5. 在新窗口中测试

1. 在新窗口中打开一个 git 仓库（测试用）
2. 按快捷键打开命令面板：
   - **Windows/Linux**: `Ctrl + Shift + P`
   - **Mac**: `Cmd + Shift + P`
3. 输入 `Claude Config: Materialize Local Config`
4. 执行命令，查看 Output 面板的输出

#### 6. 查看调试日志

- 打开 Output 面板：
  - **Windows/Linux**: `Ctrl + Shift + U`
  - **Mac**: `Cmd + Shift + U`
- 在下拉菜单中选择 `Claude Config Manager`

#### 7. 调试源代码

- 在 `src/` 目录下的 TypeScript 文件中设置断点
- 按 `F5` 启动调试，命中断点时会暂停
- 使用调试工具栏：
  - **继续 (Continue)**: `F5`
  - **单步跳过 (Step Over)**: `F10`
  - **单步进入 (Step Into)**: `F11`
  - **单步跳出 (Step Out)**: `Shift + F11`
  - **重启 (Restart)**: `Ctrl + Shift + F5` (Win) / `Cmd + Shift + F5` (Mac)
  - **停止 (Stop)**: `Shift + F5`

#### 8. 监听模式开发

```bash
# 启动监听模式，修改代码后自动编译
npm run watch
```

启动监听模式后，修改 `src/` 下的 TypeScript 文件会自动编译到 `out/` 目录。

在 Extension Development Host 窗口中按 `Ctrl + R` (Win) / `Cmd + R` (Mac) 重新加载扩展。

### 方式二：打包安装（推荐普通用户）

```bash
cd ~/Desktop/wwwroot/claude-config-manager
npm install
npm run compile
npx vsce package --no-dependencies
```

打包完成后会生成 `.vsix` 文件，安装方式：

1. 打开 VS Code
2. 按 `Ctrl + Shift + P` (Win) / `Cmd + Shift + P` (Mac) 打开命令面板
3. 输入 `Extensions: Install from VSIX...`
4. 选择生成的 `.vsix` 文件

---

## 使用方法

### 1. 打开 User Settings JSON

按快捷键打开 User Settings JSON：

- **Windows/Linux**: `Ctrl + Shift + P` → 输入 `Preferences: Open User Settings (JSON)`
- **Mac**: `Cmd + Shift + P` → 输入 `Preferences: Open User Settings (JSON)`

或者直接打开：

- **Windows**: `%APPDATA%\Code\User\settings.json`
- **Mac**: `~/Library/Application Support/Code/User/settings.json`
- **Linux**: `~/.config/Code/User/settings.json`

### 2. 添加配置示例

在 `settings.json` 中添加以下配置：

```jsonc
{
  // ============================================
  // 基础配置
  // ============================================

  // 配置变化时自动生成本地文件
  // 设为 true 可以实时同步，设为 false 需要手动执行命令
  "claudeConfig.autoMaterialize": true,

  // VS Code 启动时自动生成本地文件
  // 确保每次打开项目都有最新的配置
  "claudeConfig.materializeOnStartup": true,

  // 将生成的文件添加到 .git/info/exclude
  // 这样不会污染团队的 .gitignore 文件
  "claudeConfig.writeGitInfoExclude": true,

  // ============================================
  // 全局个人指令
  // ============================================

  // 这些指令会应用到所有项目
  // 适合存放个人编码风格、通用规则等
  "claudeConfig.globalInstructions": [
    {
      // 唯一标识符，用于内部识别
      "id": "my-engineering-style",

      // 显示名称，用于在生成的 markdown 中标识
      "name": "个人工程风格",

      // 是否启用，设为 false 可以临时禁用
      "enabled": true,

      // 优先级，数字越小越靠前
      "priority": 10,

      // 指令内容，支持 markdown 格式
      "content": "回答和编码前先识别影响范围。复杂改动必须先给出计划，再开始修改。不要为了通过类型检查而使用 any 掩盖问题。"
    },
    {
      "id": "commit-style",
      "name": "提交规范",
      "enabled": true,
      "priority": 20,
      "content": "提交信息使用中文，格式：type(scope): description\n\n- feat: 新功能\n- fix: 修复\n- docs: 文档\n- style: 格式\n- refactor: 重构"
    }
  ],

  // ============================================
  // 项目特定配置
  // ============================================

  // 根据项目目录名或 git remote 匹配
  // 适合存放项目特定的开发规则
  "claudeConfig.projectProfiles": [
    {
      // 唯一标识符
      "id": "my-project",

      // 显示名称
      "name": "我的项目",

      // 是否启用
      "enabled": true,

      // 匹配规则（满足任一条件即匹配）
      "match": {
        // 匹配工作区目录名（精确匹配）
        "rootName": "my-project",

        // 匹配 git remote URL（包含即可）
        "remoteContains": "my-project"
      },

      // 该项目的个人指令
      "instructions": [
        {
          "id": "project-api-rule",
          "name": "API 开发规则",
          "enabled": true,
          "priority": 20,
          "content": "处理 API 相关任务时，先确认请求方法、参数格式、返回类型。修改接口前必须检查是否有其他地方调用。"
        }
      ]
    },
    {
      "id": "openclaw",
      "name": "OpenClaw 项目",
      "enabled": true,
      "match": {
        "rootName": "openclaw",
        "remoteContains": "openclaw"
      },
      "instructions": [
        {
          "id": "openclaw-token",
          "name": "tokenPlan 规则",
          "enabled": true,
          "priority": 10,
          "content": "处理 tokenPlan 相关任务时，先梳理登录态、未登录态、上下游依赖和任务边界。"
        }
      ]
    }
  ],

  // ============================================
  // 分支规则
  // ============================================

  // 根据当前 git 分支名匹配
  // 支持 * 通配符
  "claudeConfig.branchRules": [
    {
      // 唯一标识符
      "id": "feature-branch-rule",

      // 显示名称
      "name": "feature 分支规则",

      // 是否启用
      "enabled": true,

      // 关联的项目配置 ID（可选）
      // 如果指定，只有匹配到对应 projectProfile 时才生效
      "projectProfileId": "my-project",

      // 分支名匹配模式，支持 * 通配符
      // 例如：feature/*, release/*, hotfix/*
      "pattern": "feature/*",

      // 优先级
      "priority": 10,

      // 规则内容
      "content": "当前是 feature 分支。禁止修改 release 配置。提交前必须说明新增文件和影响范围。"
    },
    {
      "id": "hotfix-rule",
      "name": "hotfix 分支规则",
      "enabled": true,
      "pattern": "hotfix/*",
      "priority": 5,
      "content": "当前是 hotfix 分支。只允许修复 bug，禁止新增功能。修改范围必须最小化。"
    }
  ],

  // ============================================
  // Claude Hooks 配置
  // ============================================

  // 定义 Claude Code 的 hooks
  // 会写入 .claude/settings.local.json
  "claudeConfig.hooks": [
    {
      // 唯一标识符
      "id": "notify-on-stop",

      // 是否启用
      "enabled": true,

      // 触发事件
      // 可选值：PreToolUse, PostToolUse, Notification, Stop,
      //         SubagentStop, UserPromptSubmit, SessionStart,
      //         SessionEnd, ConfigChange
      "event": "Stop",

      // 匹配器（可选，为空则匹配所有）
      "matcher": "",

      // hook 类型：command, http, prompt
      "type": "command",

      // command 类型的 hook 要执行的命令
      "command": "powershell -NoProfile -ExecutionPolicy Bypass -Command \"[console]::beep(800,200)\"",

      // 限定平台（可选，为空则所有平台生效）
      // 可选值：win32, darwin, linux
      "platforms": ["win32"]
    },
    {
      "id": "mac-notify",
      "enabled": true,
      "event": "Stop",
      "type": "command",
      "command": "osascript -e 'display notification \"Claude 任务完成\" with title \"Claude Code\"'",
      "platforms": ["darwin"]
    },
    {
      "id": "log-tool-use",
      "enabled": true,
      "event": "PreToolUse",
      "matcher": "",
      "type": "prompt",
      "prompt": "记录即将使用的工具名称和参数。"
    }
  ],

  // ============================================
  // Claude Permissions 配置
  // ============================================

  // 定义 Claude Code 的权限规则
  // 会写入 .claude/settings.local.json
  "claudeConfig.permissions": {
    // 允许的操作（白名单）
    "allow": [
      "Read",
      "Write",
      "Bash(npm run *)"
    ],

    // 禁止的操作（黑名单）
    "deny": [
      "Read(.env)",
      "Read(**/.env)",
      "Read(**/*.pem)",
      "Read(**/*secret*)",
      "Read(**/*password*)"
    ]
  },

  // ============================================
  // 环境变量配置
  // ============================================

  // 非敏感环境变量
  // 会写入 .claude/settings.local.json
  // ⚠️ 严禁存放 API key、token、password 等敏感信息
  "claudeConfig.env": {
    "CLAUDE_CONFIG_MANAGER": "1",
    "NODE_ENV": "development",
    "DEBUG": "true"
  }
}
```

### 3. 生成本地配置

有两种方式生成配置：

#### 方式一：自动同步（推荐）

当 `claudeConfig.autoMaterialize` 设置为 `true` 时，修改配置后会自动生成本地文件。

#### 方式二：手动执行命令

1. 按快捷键打开命令面板：
   - **Windows/Linux**: `Ctrl + Shift + P`
   - **Mac**: `Cmd + Shift + P`
2. 输入 `Claude Config: Materialize Local Config`
3. 执行命令

### 4. 查看生成结果

执行命令后，会自动打开 Output 面板显示生成结果：

```
[2026-07-08T16:30:00.000Z] Claude Config Manager activated.
[2026-07-08T16:30:05.000Z] 配置校验通过。
[2026-07-08T16:30:05.001Z] workspace: /path/to/your/project
[2026-07-08T16:30:05.002Z] matched profiles: my-project
[2026-07-08T16:30:05.003Z] generated: /path/to/your/project/CLAUDE.local.md
[2026-07-08T16:30:05.004Z] generated: /path/to/your/project/.claude/.local/index.md
[2026-07-08T16:30:05.005Z] generated: /path/to/your/project/.claude/.local/instructions.md
[2026-07-08T16:30:05.006Z] generated: /path/to/your/project/.claude/.local/branch-rules.md
[2026-07-08T16:30:05.007Z] generated: /path/to/your/project/.claude/settings.local.json
[2026-07-08T16:30:05.008Z] generated: /path/to/your/project/.git/info/exclude
```

---

## 命令列表

| 命令 | 快捷键 | 说明 |
|------|--------|------|
| `Claude Config: Materialize Local Config` | 无 | 生成本地 Claude 配置文件 |
| `Claude Config: Validate Configuration` | 无 | 验证配置是否合法 |
| `Claude Config: Open Generated Local Folder` | 无 | 打开生成的配置目录 |
| `Claude Config: Open VS Code Settings JSON` | 无 | 打开 VS Code 设置 JSON |

> 提示：可以为命令设置自定义快捷键。按 `Ctrl + K Ctrl + S` (Win) / `Cmd + K Cmd + S` (Mac) 打开键盘快捷方式设置。

---

## 跨设备同步

### 设置步骤

1. **机器 A**：配置 `claudeConfig.*` 设置
2. **开启 Settings Sync**：
   - 按 `Ctrl + Shift + P` (Win) / `Cmd + Shift + P` (Mac)
   - 输入 `Turn on Settings Sync`
   - 选择要同步的内容（确保勾选 `Settings`）
3. **机器 B**：登录同一个 VS Code 账号
4. **机器 B**：自动同步 `claudeConfig.*` 配置
5. **机器 B**：执行 `Claude Config: Materialize Local Config` 生成本地文件

### 同步说明

- VS Code Settings Sync 会自动同步 `settings.json` 中的配置
- 不需要手动传输配置文件
- 修改配置后会自动同步到其他设备
- 本地生成的文件**不会**同步，需要在每台机器上重新生成

---

## 快捷键速查

### 通用快捷键

| 功能 | Windows/Linux | Mac |
|------|---------------|-----|
| 打开命令面板 | `Ctrl + Shift + P` | `Cmd + Shift + P` |
| 打开设置 JSON | `Ctrl + Shift + P` → 输入命令 | `Cmd + Shift + P` → 输入命令 |
| 打开 Output 面板 | `Ctrl + Shift + U` | `Cmd + Shift + U` |
| 重新加载窗口 | `Ctrl + R` | `Cmd + R` |
| 打开键盘快捷方式 | `Ctrl + K Ctrl + S` | `Cmd + K Cmd + S` |

### 调试快捷键

| 功能 | Windows/Linux | Mac |
|------|---------------|-----|
| 启动调试 | `F5` | `F5` |
| 停止调试 | `Shift + F5` | `Shift + F5` |
| 重启调试 | `Ctrl + Shift + F5` | `Cmd + Shift + F5` |
| 单步跳过 | `F10` | `F10` |
| 单步进入 | `F11` | `F11` |
| 单步跳出 | `Shift + F11` | `Shift + F11` |
| 继续 | `F5` | `F5` |
| 切换断点 | `F9` | `F9` |

---

## 重要说明

### ✅ 正确做法

- 配置存储在 VS Code User Settings 中
- 通过 VS Code Settings Sync 跨设备同步
- 本地生成的文件自动添加到 `.git/info/exclude`
- 不会修改团队的 `CLAUDE.md`

### ❌ 禁止事项

- **不要**把 API key、token、password 等 secret 放入 `claudeConfig.*` 设置
- **不要**把生成的本地文件提交到 git
- **不要**修改团队的 `CLAUDE.md` 来加载个人配置

---

## 生成文件说明

| 文件 | 作用 | 是否提交 git |
|------|------|-------------|
| `CLAUDE.local.md` | 个人配置入口 | ❌ |
| `.claude/.local/index.md` | 索引文件 | ❌ |
| `.claude/.local/instructions.md` | 个人指令内容 | ❌ |
| `.claude/.local/branch-rules.md` | 分支规则 | ❌ |
| `.claude/settings.local.json` | Claude settings | ❌ |

---

## 配置项详细说明

### 基础配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `claudeConfig.autoMaterialize` | boolean | `true` | 配置变化时自动生成本地文件。设为 `true` 可以实时同步，设为 `false` 需要手动执行命令 |
| `claudeConfig.materializeOnStartup` | boolean | `true` | VS Code 启动时自动生成本地文件。确保每次打开项目都有最新的配置 |
| `claudeConfig.writeGitInfoExclude` | boolean | `true` | 将生成的文件添加到 `.git/info/exclude`。这样不会污染团队的 `.gitignore` 文件 |

### 全局指令配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `claudeConfig.globalInstructions` | array | `[]` | 全局个人指令，会应用到所有项目 |

**globalInstructions 数组项结构：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | ✅ | 唯一标识符，用于内部识别 |
| `name` | string | ✅ | 显示名称，用于在生成的 markdown 中标识 |
| `content` | string | ✅ | 指令内容，支持 markdown 格式 |
| `enabled` | boolean | ❌ | 是否启用，默认 `true` |
| `priority` | number | ❌ | 优先级，数字越小越靠前，默认 `100` |

### 项目配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `claudeConfig.projectProfiles` | array | `[]` | 项目特定配置，根据项目目录名或 git remote 匹配 |

**projectProfiles 数组项结构：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | ✅ | 唯一标识符 |
| `name` | string | ✅ | 显示名称 |
| `match` | object | ✅ | 匹配规则 |
| `match.rootName` | string | ❌ | 匹配工作区目录名（精确匹配） |
| `match.remoteContains` | string | ❌ | 匹配 git remote URL（包含即可） |
| `instructions` | array | ❌ | 该项目的个人指令 |
| `enabled` | boolean | ❌ | 是否启用，默认 `true` |

### 分支规则配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `claudeConfig.branchRules` | array | `[]` | 分支规则，根据当前 git 分支名匹配 |

**branchRules 数组项结构：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | ✅ | 唯一标识符 |
| `name` | string | ✅ | 显示名称 |
| `pattern` | string | ✅ | 分支名匹配模式，支持 `*` 通配符 |
| `content` | string | ✅ | 规则内容 |
| `projectProfileId` | string | ❌ | 关联的项目配置 ID |
| `enabled` | boolean | ❌ | 是否启用，默认 `true` |
| `priority` | number | ❌ | 优先级，数字越小越靠前，默认 `100` |

### Hooks 配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `claudeConfig.hooks` | array | `[]` | Claude Code hooks 配置 |

**hooks 数组项结构：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | ✅ | 唯一标识符 |
| `event` | string | ✅ | 触发事件 |
| `type` | string | ✅ | hook 类型：`command`, `http`, `prompt` |
| `command` | string | ❌ | `command` 类型要执行的命令 |
| `url` | string | ❌ | `http` 类型要请求的 URL |
| `prompt` | string | ❌ | `prompt` 类型的提示内容 |
| `matcher` | string | ❌ | 匹配器，为空则匹配所有 |
| `enabled` | boolean | ❌ | 是否启用，默认 `true` |
| `platforms` | array | ❌ | 限定平台：`win32`, `darwin`, `linux` |

**event 可选值：**

| 值 | 说明 |
|----|------|
| `PreToolUse` | 工具使用前 |
| `PostToolUse` | 工具使用后 |
| `Notification` | 通知时 |
| `Stop` | 停止时 |
| `SubagentStop` | 子代理停止时 |
| `UserPromptSubmit` | 用户提交提示时 |
| `SessionStart` | 会话开始时 |
| `SessionEnd` | 会话结束时 |
| `ConfigChange` | 配置变化时 |

### Permissions 配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `claudeConfig.permissions` | object | `{}` | Claude Code 权限配置 |

**permissions 结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| `allow` | string[] | 允许的操作（白名单） |
| `deny` | string[] | 禁止的操作（黑名单） |

### 环境变量配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `claudeConfig.env` | object | `{}` | 非敏感环境变量 |

> ⚠️ **严禁存放 API key、token、password 等敏感信息！**

---

## 常见问题

### Q: 为什么生成的文件没有被 git 忽略？

A: 检查 `.git/info/exclude` 文件是否包含以下内容：

```
# Claude Config Manager local personal files
CLAUDE.local.md
.claude/settings.local.json
.claude/.local/
```

如果没有，检查 `claudeConfig.writeGitInfoExclude` 是否设置为 `true`。

### Q: 如何查看 Claude Code 是否加载了本地配置？

A: 在 Claude Code 中执行：

```
/status    # 查看 settings sources
/memory    # 查看加载的 memory 文件
```

### Q: 配置修改后没有自动生效？

A: 检查以下配置：

- `claudeConfig.autoMaterialize` 是否设置为 `true`
- 查看 Output 面板是否有错误信息
- 或者手动执行 `Claude Config: Materialize Local Config` 命令

### Q: 如何临时禁用某个配置？

A: 将对应配置的 `enabled` 字段设置为 `false`：

```json
{
  "id": "my-rule",
  "name": "我的规则",
  "enabled": false,  // 设为 false 即可禁用
  "content": "..."
}
```

### Q: 如何设置自定义快捷键？

A: 

1. 按 `Ctrl + K Ctrl + S` (Win) / `Cmd + K Cmd + S` (Mac) 打开键盘快捷方式
2. 搜索 `Claude Config`
3. 点击加号添加自定义快捷键

---

## 开发说明

### 常用命令

```bash
# 安装依赖
npm install

# 编译
npm run compile

# 监听模式（自动编译）
npm run watch

# 打包
npx vsce package --no-dependencies
```

### 项目结构

```
claude-config-manager/
├── package.json          # 项目配置
├── tsconfig.json         # TypeScript 配置
├── .vscodeignore         # 打包排除文件
├── README.md             # 项目文档
├── src/                  # 源代码目录
│   ├── extension.ts      # 扩展入口
│   ├── types.ts          # 类型定义
│   ├── config.ts         # 配置读取
│   ├── git.ts            # Git 操作
│   ├── materializer.ts   # 配置生成
│   ├── renderer.ts       # 内容渲染
│   ├── validate.ts       # 配置验证
│   └── fs-utils.ts       # 文件工具
└── out/                  # 编译输出目录
```

---

## 许可证

MIT @2026 [Polaris](https://github.com/bugfix2020/claude-config-manager)

---

---

---

## 🚀 Powered by Human × AI Co-Creation

本项目采用 **人类主导 + AI 编程助手协作** 的研发方式完成。  
在需求分析、架构设计、代码实现、文档编写与测试验证过程中，结合了 **GPT、Claude Code 与 MiMo 2.5 Pro** 的能力，以提升工程交付效率与方案完整度。

<table align="center"><tr>
<td align="center" width="1200"><img src="docs/assets/openai.png" width="48" height="48" alt="GPT / OpenAI" /><br><b>GPT-5.5</b></td>
<td align="center" width="1200"><img src="docs/assets/claude-code.png" width="48" height="48" alt="Claude Code" /><br><b>Claude Code</b></td>
<td align="center" width="1200"><img src="docs/assets/xiaomi.png" width="48" height="48" alt="MiMo 2.5 Pro" /><br><b>mimo-v2.5-pro</b></td>
</tr></table>

> Built with curiosity, shipped with discipline.  
> 由人类负责判断，由 AI 提升效率。

### Co-Creation Roles

- **CHAT GPT**：用于架构推演、需求拆解、边界校验与文档组织。
- **Claude Code**：用于代码实现、工程化落地、重构辅助与问题排查。
- **MiMo 2.5 Pro**：用于本地化执行、代码补全、文档生成与任务推进。

> AI 参与内容仅作为开发辅助，项目最终设计、取舍、验证与发布由维护者负责。