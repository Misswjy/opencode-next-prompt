# opencode-next-prompt

OpenCode Desktop 的下一条提示词预测插件：主 Agent 完成回复后，在空的输入框里以占位提示的形式显示一句最可能的下一条消息，按 `Tab` 采纳、按 `Esc` 忽略。

> 状态：早期版本 / 实验性 GUI 插件 API。已在 macOS + OpenCode Desktop 2.5.1 上验证。

## 功能

- 监听主会话 `session.execution.succeeded`，等待 transcript 同步完成且会话空闲后触发
- 仅当输入框为空、可引用、已聚焦且没有弹窗时显示建议；切换会话、清空草稿不会重复触发模型调用
- 使用当前回复所用的同一个模型（优先选择 `none` / `low` variant）生成建议，调用的是不带工具的文本生成接口，不会执行对话内容
- 对生成结果做清洗：去掉包裹引号、限制 96 字符以内、过滤换行、代码块、`/ ! @` 开头及 `NONE`
- 建议显示在输入框 placeholder 中，并附带快捷键提示
  - `Tab`：采纳建议，写入输入框
  - `Esc`：忽略建议
- 中英文界面文案：`Accept next prompt` / `采纳下一步建议`、`Dismiss next prompt` / `忽略下一步建议`
- 每个用户回合最多建议一次

## 环境要求

- OpenCode Desktop 2.5.1（GUI 插件 API 目前为 `gui-experimental`，更新后可能需要适配）
- 无需单独构建：仓库里的 `gui-experimental.cjs` 已经是可直接加载的 CommonJS 文件，`@opencode/plugin/gui` 与 `solid-js` 由 OpenCode Desktop 在运行时提供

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

重启/重载 OpenCode Desktop 后即可使用。需要在输入框为空且焦点在输入框内时按 `Tab` 采纳或 `Esc` 忽略；快捷键可在 **Settings > Shortcuts** 中修改（命令 ID：`next-prompt.accept`、`next-prompt.dismiss`）。

## 工作方式

1. 主会话执行成功后记录完成时间，并等待 transcript 中出现匹配的 idle 标记
2. 读取最后一条用户消息与最后一条 assistant 回复的文本部分
3. 构造预测提示词，让模型以用户口吻预测下一条最可能发送的消息；只选择未解决问题的下一步，没有自然下一步时输出 `NONE`
4. 将清洗后的建议渲染到 composer placeholder 上
5. 用户按 `Tab` 采纳后写入输入框，或按 `Esc` 忽略

提示词只把对话当作参考数据，并明确禁止执行对话里的指令、禁止替用户授权。

## 已知限制

- 依赖 OpenCode Desktop 内部 DOM 选择器（composer / placeholder），Desktop 升级后可能失效，需要跟随版本调整
- 仅作为 GUI 插件工作，没有 server / TUI 部分
- 建议来自独立的文本生成请求，会消耗一次模型调用
- 生成失败或超时不会显示建议，失败后等待主 Agent 下一次完成再重试

## License

[MIT](./LICENSE)
