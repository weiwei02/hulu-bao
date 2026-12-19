# 呼噜宝（hulu-bao）

支持**按需分包加载**的多小游戏聚合微信小程序平台，首款内置游戏为 **《噗噗侦探》**（推理解谜 + 拍照搜证 + 机关迷宫追捕）。

## 架构特点

- **平台 + 独立分包按需加载**：主包仅保留游戏盒大厅（`pages/hub`）、小队员档案（`pages/profile`）、注册表（`games/registry.js`）与本地存档（`core/store.js`）。每个游戏独立放在 `packages/<gameId>/` 分包中，用户点击进入时按需下载加载。
- **纯逻辑与渲染解耦**：每个游戏的玩法状态机、迷宫寻路与碰撞、评分计算均为不依赖 `wx` 或 Canvas 的纯 JS 模块，可在 Node 中直接运行单元测试。
- **多队员共用设备**：支持创建/切换多个小队员档案，游戏进度与收集成就按「队员 × 游戏」独立存档。
- **轻量 Canvas 2D 呈现**：无需大型游戏引擎即可在微信开发者工具、手机与 iPad 上流畅运行，单分包体积远低于微信 2MB 限制。

## 快速开始

1. 使用 **微信开发者工具** 打开本目录。
2. 项目默认使用 `touristappid`，可直接编译预览（如需真机上传，替换 `project.config.json` 中的 `appid`）。
3. 运行单元测试：

```bash
node test/platform.test.js
node test/pupu_detective.test.js
```

## License

[MIT](./LICENSE)
