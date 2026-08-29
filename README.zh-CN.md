# 超级马里奥复刻（World 1-1）

一个轻量级、高还原度的经典《超级马里奥兄弟》World 1-1 复刻版，使用**纯 HTML5 Canvas + 原生 JavaScript** 开发——无需构建步骤、无框架、无需编译器。（开发中：README 将在游戏完成后完善。）

> 致敬任天堂经典的教育性质项目。所有像素画与音频均为程序化生成的原创内容，与任天堂官方无关。

## 快速开始

```bash
node serve.js        # 然后打开 http://localhost:8080
```

也可使用任意静态服务器（ES 模块必须通过 http:// 访问，直接双击 index.html 无法运行）。

## 操作说明

| 动作 | 按键 |
|---|---|
| 移动 | ← → |
| 跳跃（长按跳更高） | Z / 空格 / ↑ |
| 加速跑 | X / Shift |
| 开始 / 暂停 | Enter |
| 静音 | P |

## 运行测试

```bash
npm test   # node --test，零依赖
```

English documentation: [README.md](README.md).
