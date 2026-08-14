# Clawcade

以“养棋盘”为核心的猫咪主题 Roguelite 三消原型。玩家只进行交换与消除，技能、猫咪特性和特殊阶段会直接改变棋盘，而不是在后台堆叠不可见的数值。

## 运行

```bash
npm install
npm run dev
```

生产检查：

```bash
npm test
npm run build
```

## 当前可玩循环

选猫 → 20步三消 → 星级棋与特殊棋 → 阶段结算 → 五件商品商店 → 特殊阶段 → 难度持续增长直到失败。

## 架构

- `src/game/domain/board`：纯棋盘规则，包括生成、匹配、特殊棋、重力和补充。
- `src/game/domain/run`：阶段、步数、金币、技能容量与特殊阶段规则。
- `src/game/domain/scoring`：棋子可见价值与 Combo 计分。
- `src/game/domain/shop`：技能目录与商店抽取。
- `src/game/application`：把棋盘、计分、猫咪特性和局内状态编排成用例。
- `src/game/presentation/scenes`：Phaser 场景与流程跳转。
- `src/game/presentation/views`：棋盘、棋子和 HUD 表现。
- `src/game/presentation/animation`：可复用动效参数与效果层。
- `tests`：不依赖渲染器的规则测试。

领域层不引用 Phaser，因此可以独立测试、平衡和迁移。当前棋子及猫咪均为代码生成的占位美术，可以在不修改玩法规则的情况下替换为正式资源。

## 开发预览

开发环境提供视觉回归入口：

- `/?preview=settlement`
- `/?preview=shop`

这些入口只在 Vite 开发模式生效，不进入生产流程。
