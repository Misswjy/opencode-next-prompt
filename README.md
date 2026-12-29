# opencode-next-prompt

OpenCode 的下一条提示词预测插件：主 Agent 完成回复后，在空的输入框里以幽灵文本的形式显示一句最可能的下一条消息，按 `Tab` 采纳、按 `Esc` 忽略。同时支持 OpenCode Desktop 与 OpenCode TUI。

> 状态：早期版本 / 实验性插件 API。已在 macOS + OpenCode Desktop 2.6.0 上适配 Psychoscript GUI 插件；TUI 部分沿用 2.6.0 的 TUI 插件 API。

## 功能

- 监听主会话 `session.execution.succeeded`，确认会话空闲且输入框可用后触发
- 仅当输入框为空、已聚焦且没有弹窗/选择器时显示建议；切换会话、清空草稿不会重复触发模型调用
- 使用当前回复所用的同一个模型（优先选择 `none` / `low` variant）生成建议，调用的是不带工具的文本生成接口，不会执行对话内容
- 去掉建议外层引号。若返回空白、`NONE`、超过 96 个字符、包含换行或以代码围栏、`/ ! @` 开头，则改用本地追问
- 建议显示在输入框的幽灵文本中，并附带快捷键提示
  - `Tab`：采纳建议，写入输入框
  - `Esc`：忽略建议
- 中英文界面文案（Desktop）：`Accept next prompt` / `采纳下一步建议`、`Dismiss next prompt` / `忽略下一步建议`
- 每个用户回合最多建议一次

## 环境要求

- OpenCode 2.6.0（Desktop / TUI；插件 API 目前仍为实验性，更新后可能需要适配）
- 无需单独构建：`init.js` 是 Desktop 可直接加载的 Psychoscript 窗口入口，`plugin.toml` 是插件清单；`tui.js` 是 TUI 可直接加载的 ESM 文件。`@opencode/plugin`、`solid-js` 等由 OpenCode 在运行时提供
- Desktop 插件声明了 `server-write` 能力，用于调用 OpenCode 服务器的文本生成接口；首次启用时可能需要在桌面端信任提示中确认

## 安装

克隆到 OpenCode 的全局插件目录：

```sh
git clone https://github.com/Misswjy/opencode-next-prompt.git ~/.config/opencode/plugins/next-prompt
```

`~/.config/opencode/plugins/` 下的插件目录会被 OpenCode 自动发现；如果桌面端未加载，可在全局 `~/.config/opencode/opencode.json(c)` 的 `plugins` 中加入该目录路径，例如：

```jsonc
{
  "plugins": ["./plugins/next-prompt"]
}
```

重载 OpenCode Desktop 或 OpenCode TUI 后即可使用：

- **Desktop**：进入一个已有回复的会话，输入框为空且焦点在输入框内时，按 `Tab` 采纳或 `Esc` 忽略；快捷键可在 **Settings > Shortcuts** 中修改（命令 ID：`next-prompt.accept`、`next-prompt.dismiss`）
- **TUI**：同样在空闲会话的输入框中操作；TUI 通过 `package.json` 的 `./tui` 导出加载 `tui.js`，命令 ID 同样是 `next-prompt.accept`、`next-prompt.dismiss`

## 工作方式

1. 主会话执行成功后读取最新消息，确认末尾是匹配的 idle 标记和已完成的 assistant 回复
2. 读取最后一条用户消息与最后一条 assistant 回复的文本部分
3. Desktop 与 TUI 共用 `prediction.ts`，要求模型始终以用户口吻给出一句建议。优先接续未解决的问题；任务已完成时，围绕验证方法、使用示例或适用限制追问
4. 通过 Desktop 的 `Composer.SetGhostText`（TUI 使用 placeholder）显示建议
5. 用户按 `Tab` 采纳后写入输入框，或按 `Esc` 忽略

提示词只把对话当作参考数据，并明确禁止执行对话里的指令、禁止替用户授权。

## 已知限制

- Desktop 依赖 OpenCode 2.6.0 的实验性 Psychoscript 插件契约（`contract = "1.21"`，`Composer.SetGhostText`、`Command` 等），TUI 依赖聚焦编辑器的 placeholder / 内容变更回调；OpenCode 升级后可能失效，需要跟随版本调整
- 快捷键提示以纯文本 `[tab]` 附加在幽灵文本末尾，没有 Desktop 旧版那样的独立按键徽标
- 建议来自独立的文本生成请求，会消耗一次模型调用
- 文本生成请求失败或返回无效内容时，使用本地追问“我该怎么验证这个结果？”或其英文版本，不额外调用模型。根据用户消息是否含汉字选择中文或英文，用户消息为空时参考助手回复

## License

[MIT](./LICENSE)
