const assert = require("node:assert/strict")
const { test } = require("node:test")
const { prediction, suggestion } = require("../prediction.ts")

test("共享模块显式导出 TUI 所需的两个函数", async () => {
  const prompts = await import("../prediction.ts")
  assert.equal(prompts.prediction, prediction)
  assert.equal(prompts.suggestion, suggestion)
})

test("任务完成时仍要求模型给出一句追问", () => {
  const prompt = prediction("修复登录问题", "已修复，测试通过。")
  assert.match(prompt, /任务已经完成.*追问/)
  assert.match(prompt, /不得留空或输出 NONE/)
})

test("保留正常建议，去掉外层引号和空白", () => {
  const text = "能举个登录失败的例子吗？"
  for (const raw of [text, ` “${text}” `, `"${text}"\n`]) {
    assert.equal(suggestion(raw, "修复登录问题", "已修复"), text)
  }
  assert.equal(suggestion("a".repeat(96), "test", "done"), "a".repeat(96))
})

test("生成失败、空白和被过滤的内容都替换为可采纳的追问", () => {
  for (const raw of [undefined, "", " \n ", "NONE", "“none”", '""', "a\nb", "a".repeat(97), "```js", "/run", "!ls", "@agent"]) {
    assert.equal(suggestion(raw, "修复登录问题", "Done"), "我该怎么验证这个结果？")
  }
})

test("本地追问优先使用用户消息的语言，缺少用户文本时参考助手回复", () => {
  assert.equal(suggestion("", "Fix login", "已修复"), "How can I verify this result?")
  assert.equal(suggestion("", "  ", "已修复"), "我该怎么验证这个结果？")
})
