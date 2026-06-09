# 🏗️ Cocos Creator 模块化架构设计

> `interface → main → mgr → ui` 分层思想。

---

## 📁 目录结构

```
assets/Scripts/
├── core/                          ← 基础设施
│   ├── module.ts                  ← 🎯 全局 Module 注册表
│   ├── event_bus.ts               ← 事件总线
│   └── game_manager.ts            ← 游戏入口 + 预加载
│
├── Item/                          ← 物品系统（配置查询）
│   ├── item_config.ts             ← ItemConfig + Item 类型
│   ├── item_interface.ts          ← IItemMain 接口
│   ├── item_mgr.ts                ← 包裹导表数据
│   └── item_main.ts               ← 声明 + 注册
│
├── Bag/                           ← 背包系统（容器逻辑）
│   ├── bag_config.ts              ← MAX_SLOTS
│   ├── bag_interface.ts           ← IBagMain + IBagMgr
│   ├── bag_mgr.ts                 ← 纯逻辑（零 Cocos 依赖）
│   ├── bag_main.ts                ← 声明 + 注册 + 事件
│   └── bag_panel.ts               ← UI 渲染
│
├── Ui/                            ← UI 管理系统
│   ├── ui_config.ts               ← 枚举 + 类型 + FrameInstance
│   ├── ui_interface.ts            ← IUiMain 接口
│   ├── ui_main.ts                 ← 声明 + 注册
│   └── ui_manager.ts              ← 面板栈 + 层级 + 互斥 + 动态加载
│
├── Equip/
├── Enemy/
└── Map/
```

---

## 🎯 Module 系统 — 一次注册，全局访问

### 设计动机

跨模块调用不再需要 `find('Canvas/xxx')?.getComponent(...)`，改为 `module.xxx.xxx()`。

```typescript
// ❌ 传统 Cocos
const bag = find("Canvas/BagPanel")?.getComponent(BagPanel);
bag?.addItem(sword);

// ✅ Module 系统
module.bag.addItem(sword);
```

### 核心实现

**`core/module.ts`** — 全局注册表

```typescript
import { IBagMain } from "../Bag/bag_interface";
import { IItemMain } from "../Item/item_interface";
import { IUiMain } from "../Ui/ui_interface";

export interface IModuleRegistry {
	readonly bag: IBagMain;
	readonly item: IItemMain;
	readonly ui: IUiMain;
}

class ModuleRegistry implements IModuleRegistry {
	private static _bag!: IBagMain;
	private static _item!: IItemMain;
	private static _ui!: IUiMain;

	get bag() {
		return ModuleRegistry._bag;
	}
	get item() {
		return ModuleRegistry._item;
	}
	get ui() {
		return ModuleRegistry._ui;
	}

	static register<K extends keyof IModuleRegistry>(
		key: K,
		instance: IModuleRegistry[K],
	) {
		(ModuleRegistry as unknown as Record<string, unknown>)[
			"_" + String(key).toLowerCase()
		] = instance;
	}
}

export const module: IModuleRegistry = new ModuleRegistry();
export { ModuleRegistry };
Object.assign(globalThis, { module });

declare global {
	const module: IModuleRegistry;
}
export {};
```

**`Bag/bag_main.ts`** — 声明 + 注册

```typescript
import { ModuleRegistry } from "../core/module";
import { EventBus } from "../core/event_bus";

export class BagMain implements IBagMain {
	private _mgr: IBagMgr;

	constructor() {
		this._mgr = new BagMgr();
		ModuleRegistry.register("bag", this);
	}

	addItem(item: Item): AddResult {
		const r = this._mgr.addItem(item);
		if (r.success) EventBus.emit("bag_changed");
		return r;
	}
}
```

**`core/game_manager.ts`** — 启动时预加载

```typescript
onLoad() {
  director.addPersistRootNode(this.node);

  new ItemMain();
  new BagMain();
  new UiMain();
  // ...
  // 此后 module.item / module.bag / module.ui 全局可用
}
```

### 使用方式

```typescript
module.item.create(1001, 5); // 创建 5 把铁剑
module.bag.addItem(sword); // 入包 → { success: true, slot: 3 }
module.bag.hasItem(1001); // → true
module.ui.openDialog("确定删除？", cb);
```

### 四层分离

| 层              | 职责                   | 依赖                                   |
| --------------- | ---------------------- | -------------------------------------- |
| `_config.ts`    | 类型 + 常量            | 无                                     |
| `_interface.ts` | 接口定义               | 无                                     |
| `_main.ts`      | 声明 + 注册 + 事件触发 | 接口 + mgr + ModuleRegistry + EventBus |
| `_mgr.ts`       | 核心逻辑 + 数据管理    | 接口 + config（零 Cocos 依赖）         |
| `_panel.ts`     | UI 渲染 + 交互         | Cocos Component + module               |

---

## 📦 物品系统 — 配置查询

```
Item 模块不存物品实例，只负责"字典查词"。
数据源是导表 info_item.ts → get_item_cfg(id)。
```

### 类型定义

```typescript
// Item/item_config.ts
import type { info_item } from "../../Data/info_item";

export type ItemConfig = info_item; // 配置表字段

export interface Item extends ItemConfig {
	// 运行时实例
	count: number;
}
```

### 接口

```typescript
// Item/item_interface.ts
export interface IItemMain {
	getConfig(id: number): ItemConfig | undefined;
	create(id: number, count?: number): Item | null;
	isStackable(id: number): boolean;
}
```

### 核心逻辑

```typescript
// Item/item_mgr.ts
import { get_item_cfg } from "../../Data/info_item";

export class ItemMgr implements IItemMain {
	getConfig(id: number): ItemConfig | undefined {
		return get_item_cfg(id);
	}

	create(id: number, count = 1): Item | null {
		const cfg = this.getConfig(id);
		return cfg ? { ...cfg, count } : null;
	}

	isStackable(id: number): boolean {
		const cfg = this.getConfig(id);
		return cfg ? cfg.maxStack > 1 : false;
	}
}
```

### 使用

```typescript
const cfg = module.item.getConfig(1001); // → ItemConfig（不含 count）
const item = module.item.create(1001, 5); // → Item（含 count）
module.item.isStackable(1001); // → boolean
```

---

## 🎒 背包系统 — 容器逻辑

### 数据结构

```typescript
// Bag/bag_config.ts
export const MAX_SLOTS = 30;

// Bag/bag_interface.ts
export interface AddResult {
	success: boolean;
	remaining: number; // 未装下的数量
	slot?: number; // 装到了哪个格子
}

export interface BagSlotInfo {
	itemId: number;
	count: number;
}

export interface BagSaveData {
	slots: ({ itemId: number; count: number } | null)[];
}
```

### 纯逻辑（bag_mgr.ts）

```
addItem     → 优先堆叠同款 → 找空位 → 返回 AddResult
removeItem  → 清空格子 → 返回 Item
swapSlots   → 交换两个格子
splitItem   → 拆堆到空位
findItem / countItem / findEmptySlot → 查询
```

### 存档 / 读档

```typescript
// 存档
const save = module.bag.toJSON();
// → { slots: [{ itemId: 1001, count: 5 }, null, ...] }

// 读档
module.bag.fromJSON(save);
// → 遍历 slot → module.item.create(id, count) → 重建 Item → addItem
```

---

## 🖼️ UI 系统 — 三层结构

```
Canvas (层级容器)
 └── Frame (窗口骨架：标题栏 + 内容区占位)
      └── Panel (内容页面：动态加载 + 切换)
```

### 场景节点结构

```
Canvas
├── SceneLayer          ← 游戏场景
├── HUDLayer            ← 血条 / 小地图 / 快捷入口
├── PanelLayer          ← 背包 / 装备 / 商城
├── DialogLayer         ← 确认框 / 设置
├── TipsLayer           ← 飘字 / Toast
└── LoadingLayer        ← 加载遮罩（永远在最上面）
```

### UiManager — 面板栈 + 互斥

```typescript
module.ui.openFrame(FRAME_CHARACTER);
module.ui.switchFramePanel(FRAME_CHARACTER, PANEL_EQUIP);
module.ui.closeFrame(FRAME_CHARACTER);

module.ui.showTips("获得金币 x100");
module.ui.showLoading();
module.ui.hideLoading();
```

### 互斥规则

```
CanvasConfig.muteCanvas   →  跨 Canvas 互斥（上层关下层）
PanelConfig.mutePanels    →  同 Canvas 内 Panel 互斥

示例：
  Dialog 打开  →  muteCanvas: Panel    →  关 Panel Canvas 上所有 Frame
  Loading 打开 →  muteCanvas: Dialog,Panel,Tips →  关所有下层
  背包 打开    →  mutePanels: [EQUIP,SKILL] →  只关装备和技能面板
  Tips 打开    →  mutePanels: []  →  叠加，不影响任何面板
```

---

## 🔄 事件总线

```typescript
// 监听
EventBus.on("bag_changed", this.refresh, this);
EventBus.once("game_start", this.onStart, this);

// 发射
EventBus.emit("bag_changed");
EventBus.emit("enemy_die", enemy, killer);

// 取消
EventBus.off("bag_changed", this.refresh, this); // 单个
EventBus.offAll("bag_changed"); // 全部

// 调试
EventBus.debug(); // { bag_changed: 3, enemy_die: 1 }
EventBus.clear(); // 一键清空
```

**完整实现见 `core/event_bus.ts`**

---

## 📊 导表工具输出

```
输出目录/
├── info_item.ts              ← export interface info_item + const _data
├── info_item_const.ts        ← export const ITEM_SWORD = 1001;
├── info_panel.ts
├── info_panel_const.ts       ← export const PANEL_BAG = 101;
├── info_frame.ts
├── info_canvas.ts
└── index.ts
```

### 使用

```typescript
// 常量（有智能提示）
import * as Const from "../config/info_item_const";
module.item.create(Const.ITEM_SWORD, 5);

// 数据（接口类型自动推断）
import panelConfigs from "../config/info_panel";
const cfg = panelConfigs["101"]; // cfg.panelName ✅
```

---

## 📏 号段规划

| 号段          | 用途           |
| ------------- | -------------- |
| 101 - 199     | 角色相关 Panel |
| 201 - 299     | 弹窗 Dialog    |
| 301 - 399     | 商城           |
| 901 - 999     | 系统级 Panel   |
| 1001 - 1099   | HUD 组件       |
| 10 - 19       | Frame          |
| 10001 - 19999 | 物品           |

---

## 🔑 关键原则

1. **数据层纯 TS** → `_mgr.ts` 零 Cocos 依赖，可单元测试
2. **UI 层只渲染** → `_panel.ts` 不处理逻辑，只监听事件
3. **跨模块走 module** → 不 `find()`，不 `getComponent()`
4. **配置表驱动** → 数值不进代码，Excel → `.ts` 内联数据 + 常量
5. **Item 只查询不操作** → 配置表数据归 Item，容器操作归 Bag
6. **Panel互斥** → 同 Canvas 内互斥由 Panel 的 `mutePanels` 管理
