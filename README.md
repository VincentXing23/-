# 碰头吃饭（Meetup Meal Planner）

一个开源、零依赖的同城见面约饭地点规划工具。填写参与人的出发地、交通方式、预算和饮食要求，生成一份可直接交给大模型的完整 Prompt；大模型再主动查询天气与地图路线，比较后给出 3 个方案。

默认城市为上海，也支持修改为其他城市。

> [!IMPORTANT]
> 请使用具备**联网搜索、天气查询和地图路线规划能力**的在线对话模型。仅支持普通文本对话或未启用相关工具的模型无法真正查询天气与路线，只能根据已有知识进行保守估算。

## 两种使用版本

这个仓库提供两个入口，面向不同使用场景：

| 版本 | 适合谁 | 使用方式 | 特点 |
| --- | --- | --- | --- |
| 日常对话版 | 希望直接使用 ChatGPT、Claude、Gemini 等产品的普通用户 | 打开网页填写表单，或修改 [`PROMPT.md`](PROMPT.md)，复制全文给大模型 | 通用、直观、不需要安装 |
| 开发者 Skill 版 | 使用 Codex，或希望复用稳定工作流的开发者 | 调用 [`.agents/skills/plan-meetup-meal/`](.agents/skills/plan-meetup-meal/) 中的 Skill | 自动触发查询、比较和结构化输出流程 |

两版采用相同的规划原则。日常版强调“复制即用”，Skill 版强调“重复调用时保持工作流一致”。
无论选择哪一版，都应确认当前模型已启用天气与地图/路线工具。

## 两种规划模式

日常对话版和开发者 Skill 版都支持：

| 模式 | 输入重点 | 路线比较 |
| --- | --- | --- |
| 普通约饭 | 每人的出发地、出行方式和限制 | 出发地 → 候选地点 |
| 二人工作日会晤 | 两人的公司、家、下班时间和出行方式 | 公司 → 候选地点，以及候选地点 → 家 |

二人工作日会晤模式会额外比较最早可到时间、双方等待时间差和散场回家负担，并给出建议会晤时间。天气查询、雨天室内连通、预算、忌口、步行与换乘限制等规则与普通约饭模式完全相同。

## 日常对话版

### 方法一：使用网页生成器

1. 下载或克隆仓库。
2. 直接用浏览器打开 `index.html`，无需安装依赖，也无需启动服务。
3. 填写至少一位参与人的出发地和其他条件。
4. 确认在线对话模型已启用联网、天气查询和地图/路线规划功能。
5. 点击“生成完整 Prompt”，复制后发送给该模型。

也可以通过 GitHub Pages 发布：在仓库的 **Settings → Pages** 中选择从默认分支根目录部署即可。

### 方法二：直接修改 Markdown

打开 [`PROMPT.md`](PROMPT.md)，修改“输入区”，再将全文复制给大模型。这种方式最适合想自己调整规则或版本管理输入的人。

可参考 [`examples/shanghai-rainy-day.md`](examples/shanghai-rainy-day.md) 中的填写示例。
二人工作日模式可参考 [`examples/shanghai-workday-two-person.md`](examples/shanghai-workday-two-person.md)。

## 开发者 Skill 版

仓库内置 `plan-meetup-meal` Skill，路径为：

```text
.agents/skills/plan-meetup-meal/
├── SKILL.md
└── agents/
    └── openai.yaml
```

### 在当前仓库使用

用 Codex 打开本仓库后，仓库级 Skill 会被自动发现。显式调用示例：

```text
$plan-meetup-meal

周五 19:00 在上海见面吃饭：
- A 从徐家汇出发，公共交通，步行不超过 800 米
- B 从静安寺出发，公共交通，换乘不超过 2 次
- C 从五角场出发，公共交通
人均 120-220 元，不吃辣，优先商场内餐厅，不推荐具体餐厅。
```

二人工作日会晤示例：

```text
$plan-meetup-meal

二人工作日会晤：A 公司在陆家嘴、家在徐家汇、18:00 下班；
B 公司在虹桥商务区、家在静安寺、18:30 下班；均乘公共交通。
请查询天气和双向路线，推荐三个少等待且散场回家方便的地点。
```

也可以只描述需求；当请求与 Skill 的 `description` 匹配时，Codex 可以隐式调用它。Codex 会从当前目录向仓库根目录扫描 `.agents/skills`。详见 [OpenAI 官方 Skills 文档](https://developers.openai.com/codex/skills)。

### 跨项目使用

如果希望在所有本地项目中使用，可将 Skill 文件夹复制到用户级目录：

```text
$HOME/.agents/skills/plan-meetup-meal/
```

Skill 更新后 Codex 通常会自动检测；若未出现，可重启 Codex。

当前采用独立 Skill，便于在 GitHub 上阅读、修改和仓库内复用。如果未来需要一键分发或同时捆绑地图连接器，再封装为 Plugin 会更合适；OpenAI 官方也建议将面向广泛安装的可复用 Skill 进一步打包为 Plugin。

## 查询与决策原则

生成的 Prompt 和 Skill 都要求模型：

- 根据城市和见面时间主动查询天气，不要求用户预先填写天气；
- 先筛选候选商圈，再查询每位参与人到候选地点的地图路线；
- 比较耗时、换乘次数、末端步行和雨天室内连通性；
- 二人工作日模式同时比较下班到场、最早可到时间、等待差和散场回家路线；
- 优先保证交通公平、预算匹配和忌口安全；
- 给出天气来源、路线工具、查询时间和必要的数据限制；
- 无法联网或调用地图时明确降级为保守估算，不假装完成查询。

## 能力边界

- 网页生成器只在浏览器本地拼接 Prompt，不连接大模型、地图或天气服务，也不会上传表单内容。
- 最终查询能力取决于你使用的大模型及其可用工具。只有普通文本能力的模型无法真正查询实时天气或地图路线。
- 未来日期的交通耗时通常是计划值或典型值，并非实时路况。
- 排队、营业状态、停车位和室内通道开放状态仍应在出发前通过地图或商场官方渠道复核。

## 本地开发

项目没有第三方依赖。修改后可运行最小检查：

```bash
node --check app.js
node --check prompt-core.js
python3 -m http.server 8000
```

然后打开 `http://localhost:8000`。

## 项目结构

```text
.
├── .agents/skills/plan-meetup-meal/  # 开发者 Skill 版
├── examples/                         # 示例输入
├── index.html                        # 日常版网页入口
├── app.js                            # 表单与 Prompt 生成逻辑
├── prompt-core.js                    # 网页使用的核心规则
├── styles.css                        # 页面样式
├── PROMPT.md                         # 可直接编辑的日常版 Prompt
├── CONTRIBUTING.md
└── LICENSE
```

## 贡献

欢迎提交 Issue 或 Pull Request，尤其欢迎补充其他城市的交通规则、可验证的信息源和真实使用反馈。提交前请阅读 [`CONTRIBUTING.md`](CONTRIBUTING.md)。

## License

[MIT](LICENSE)
