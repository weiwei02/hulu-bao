<div align="center">

<img src="assets/resources/images/char_pupu.png" alt="呼噜宝侦探 Logo" width="140" />

# 呼噜宝侦探 (`hulu-bao`)

**面向 8–12 岁少儿的漫画推理微信小游戏**  
`Cocos Creator 3.8.3` · `TypeScript` · `WeChat Mini Game` · `Asset Bundle 分包` · `MIT License` · `EP01–EP90 已完稿 / 300 话规划`

</div>

《呼噜宝侦探》是一款融合短篇漫画分镜与本格推理的微信小游戏，面向 8–12 岁小学生玩家。玩家将与呼噜宝、小熊布朗一同走过 **漫画开场 → 交叉问询 → 现场搜证 → 排除法推理 → 当面对质 → 益智脑力机关** 六大探案环节，通过真实科学常识与严密逻辑一步步揭开谜底。

> **画面说明**：以下展示均为仓库内真实美术原画、场景底图与 UI 背景素材（来源：`assets/resources/images/` 与 `remote_bundles/scenes/`）。带有实时 HUD、气泡与交互热区的**实机运行截图**待在 Cocos Creator / 微信开发者工具中补采至 `docs/assets/` 后替换或并列展示。

## 游戏画面与核心流程预览

| 侦探事务所主界面 | 案件档案选关 | 漫画开场 · 绿叶小镇 |
| :---: | :---: | :---: |
| <img src="remote_bundles/scenes/ui_detective_office_day.jpg" alt="侦探事务所主界面" width="280" /> | <img src="remote_bundles/scenes/ui_episodes_archive.jpg" alt="案件档案选关" width="280" /> | <img src="remote_bundles/scenes/stage_story_village_morning.jpg" alt="绿叶小镇晨景" width="280" /> |
| 每日委托、案件入口与事务所氛围 | 分季选关与档案进度墙 | 两格漫画分镜引出悬念 |

| 现场搜证 · 面包巷 | 排除法推理板 | 嫌疑人画廊 |
| :---: | :---: | :---: |
| <img src="remote_bundles/scenes/stage_explore_bakery_lane.jpg" alt="面包巷现场搜证" width="280" /> | <img src="remote_bundles/scenes/ui_deduction_board.jpg" alt="推理板" width="280" /> | <img src="remote_bundles/scenes/ui_suspect_gallery.jpg" alt="嫌疑人画廊" width="280" /> |
| 点击真实画面物体收集 8 件线索（4 真 + 4 干扰） | 无剧透排除法交互推演 | 公开身份展示与最终指认 |

| 高潮当面对质 | 迷宫追捕 · 海风港湾 | 破案胜利结算 |
| :---: | :---: | :---: |
| <img src="remote_bundles/scenes/stage_contra_night_spotlight.jpg" alt="夜间对质舞台" width="280" /> | <img src="remote_bundles/scenes/stage_maze_harbor_dock.jpg" alt="海风港湾追捕" width="280" /> | <img src="remote_bundles/scenes/ui_result_win.jpg" alt="破案胜利结算" width="280" /> |
| 3 轮单证出示对质，拆穿谎言 | 终局益智追捕与多玩法机关 | 推理分 + 益智分双维结算 |

## 核心主角立绘（`assets/resources/images/`）

| 呼噜宝侦探 | 小熊布朗 | 汪汪警官 | 怪盗 U | 斗牛犬老板 | 见习助手豆豆 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <img src="assets/resources/images/char_pupu.png" alt="呼噜宝侦探" width="90" /> | <img src="assets/resources/images/char_brown.png" alt="小熊布朗" width="90" /> | <img src="assets/resources/images/char_police.png" alt="汪汪警官" width="90" /> | <img src="assets/resources/images/char_thief.png" alt="怪盗 U" width="90" /> | <img src="assets/resources/images/char_baker.png" alt="斗牛犬老板" width="90" /> | <img src="assets/resources/images/char_apprentice.png" alt="见习助手豆豆" width="90" /> |

除 6 位核心主角原画 PNG 外，项目还在 `remote_bundles/characters/` 中收录了 20+ 位配角立绘，并在 `assets/scripts/vector/VectorCharacter.ts` 中提供绘本风矢量角色绘制方案。

## 项目亮点

- **严密逻辑与零剧透设计**：每话遵循「8 件线索（4 真 + 4 高拟真干扰）+ 5 步排除法 + 3 轮单证出示对质」，搜证阶段不贴真伪标签、指认前不提前点破真凶。
- **科学常识与儿童安全**：诡计涵盖光学反射、热空气对流、磁力穿透、摩尔斯电码、晶体形态与声学阻尼等真实原理，严禁出现品尝不明液体或危险示范。
- **30+ 种益智脑力玩法**：由 `assets/scripts/PuzzleRenderer.ts` 与 `assets/scripts/core/PuzzleCatalog.ts` 驱动，涵盖密码锁、证物数独、激光电网校准、滑块华容道、找不同、时间线还原、天平推理等。
- **混合美术与分包架构**：核心场景与 6 位主角保留手绘漫画原画，道具与环境痕迹由 `VectorPropKit.ts` 矢量化并通过 `SceneThemeComposer.ts` 合成多主题场景；`assets/bundles/` 与 `remote_bundles/` 支持微信小游戏包体瘦身。
- **300 话扩编路线图**：已完成第 1–9 季（**`EP01`–`EP90`**）正式细化剧本，并备好第 7–30 季（`EP61`–`EP300`）完整规划与分话蓝图。

## 目录结构

```text
hulu-bao/
├── assets/
│   ├── bundles/                 # Cocos 分包（ep02–ep06、核心包）
│   ├── images/                  # 同步副本（主运行立绘以 resources/images/ 为准）
│   ├── resources/               # 内置运行时资源（含 6 位默认开源主角立绘）
│   ├── scenes/                  # 主场景文件
│   └── scripts/
│       ├── HuluBaoApp.ts        # 游戏主入口与流程控制
│       ├── PuzzleRenderer.ts    # 30+ 益智机关渲染与交互
│       ├── core/                # 引擎、剧集数据、音频、远程资源、存档与配置
│       ├── hub/                 # 大厅控制器
│       └── vector/              # 矢量角色、矢量道具库与场景主题合成器
├── remote_bundles/              # 远端分包资源（不打进主包）
│   ├── audio/                   # sfx 音效与 voice 语音包
│   ├── characters/              # 配角立绘（含 _raw 原图）
│   └── scenes/                  # 107 张场景底图、UI 背景与分季漫画图
├── docs/
│   ├── 60_EPISODES_DESIGN_BIBLE.md  # 前 60 话设计总纲
│   ├── qa_audit_report.md           # 图文一致性自动审计报告
│   ├── assets/                      # 预留：实机运行截图目录
│   └── stories/                     # 剧本总索引、300 话蓝图及 EP01–EP90 正式剧本
├── scripts/
│   ├── build-wechat.sh          # Cocos Creator 3.8.3 微信小游戏命令行构建
│   ├── validate-mazes.mjs       # 迷宫关卡校验
│   ├── playtest-engine.mjs      # 引擎逻辑自动化测试
│   └── verify-cocos-app.py      # Cocos 运行校验脚本
├── game.js / game.json          # 微信小游戏入口与横屏配置
├── project.config.json          # 调试配置（默认保持 touristappid）
├── AGENTS.md                    # 项目开发与验收红线规范
└── LICENSE                      # MIT License
```

## 快速开始

### 环境要求

- **Cocos Creator 3.8.3**（macOS 默认路径：`/Applications/Cocos/Creator/3.8.3/CocosCreator.app`）
- **Node.js 18+**（用于类型检查与校验脚本）
- **微信开发者工具**（用于预览与真机调试）

### 常用命令

```bash
# TypeScript 类型检查
npm run typecheck

# 迷宫连通性与合法性校验
npm run validate:mazes

# 使用 Cocos Creator 3.8.3 构建微信小游戏产物至 build/wechatgame
bash scripts/build-wechat.sh
```

### 打开与调试

1. 使用 **Cocos Creator 3.8.3** 打开仓库根目录 `hulu-bao/`。
2. 构建完成后，用 **微信开发者工具** 导入 `build/wechatgame`。
3. 如需填入个人微信小游戏 AppID，请仅写在已加入 `.gitignore` 的本地覆盖文件 `project.private.config.json` 中，切勿提交到仓库。

## 重要文档

- **开发与验收红线**：[AGENTS.md](AGENTS.md)
- **前 60 话设计总纲**：[docs/60_EPISODES_DESIGN_BIBLE.md](docs/60_EPISODES_DESIGN_BIBLE.md)
- **图文一致性审计报告**：[docs/qa_audit_report.md](docs/qa_audit_report.md)
- **剧本总索引（已完稿 `EP01`–`EP90`）**：[docs/stories/README_INDEX.md](docs/stories/README_INDEX.md)
- **300 话扩编总纲与分话蓝图**：
  - [docs/stories/01_300EP_MASTER_PLAN.md](docs/stories/01_300EP_MASTER_PLAN.md)
  - [docs/stories/PLANS_S07_S18.md](docs/stories/PLANS_S07_S18.md)
  - [docs/stories/PLANS_S19_S30.md](docs/stories/PLANS_S19_S30.md)

## 当前待办与实机截图补充

- **实机运行截图**：`docs/assets/` 当前为空；建议在 Cocos Creator / 微信开发者工具运行后，补采 4–6 张带真实 UI、对话气泡、热区放大镜与益智机关的截图（建议命名：`shot_01_office.png`、`shot_02_story.png`、`shot_03_investigate.png`、`shot_04_deduce.png`、`shot_05_confront.png`、`shot_06_puzzle.png`），放入 `docs/assets/` 并替换上方底图预览。
- **已知图文审计待修复项**：见 [docs/qa_audit_report.md](docs/qa_audit_report.md)（包括 15 话污染厨房图切换、部分热区坐标避让立绘以及第 7–60 话矢量道具补齐）。
- **剧本进度**：`EP01`–`EP90` 已完稿，后续 `EP91`–`EP300` 按季推进。

## 安全与隐私规范

- `project.config.json` 中必须保持 `"appid": "touristappid"`，**严禁提交真实微信 AppID、COS 密钥或任何私有凭证**。
- 所有私有配置与本地缓存（如 `project.private.config.json`、`.env*`、`.cos_upload_cache.json`）均已在 `.gitignore` 中排除。

## 开源协议

本项目基于 [MIT License](LICENSE) 开源。
