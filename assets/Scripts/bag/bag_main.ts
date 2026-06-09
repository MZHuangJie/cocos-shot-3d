// ========== Bag/bag_main.ts — 声明 + 注册 + 事件 ==========

import { ModuleRegistry } from "../core/module";
import { EventBus } from "../core/event_bus";
import { Item } from "../item/item_config";
import {
	IBagMain,
	BagSlotInfo,
	AddResult,
	BagSaveData,
	IBagMgr,
} from "./bag_interface";
import { BagMgr } from "./bag_mgr";
import { MAX_SLOTS } from "./bag_config";

export class BagMain implements IBagMain {
	private _mgr: IBagMgr;

	public constructor() {
		this._mgr = new BagMgr();
		ModuleRegistry.register("bag", this);
	}

	public addItem(item: Item): AddResult {
		const r = this._mgr.addItem(item);
		if (r.success) EventBus.emit("bag_changed");
		return r;
	}

	public removeItem(slot: number): Item | null {
		const item = this._mgr.removeItem(slot);
		if (item) EventBus.emit("bag_changed");
		return item;
	}

	public swapSlots(a: number, b: number): void {
		this._mgr.swapSlots(a, b);
		EventBus.emit("bag_changed");
	}

	public splitItem(slot: number, count: number): Item | null {
		const r = this._mgr.splitItem(slot, count);
		if (r) EventBus.emit("bag_changed");
		return r;
	}

	public get slots(): ReadonlyArray<BagSlotInfo> {
		return this._mgr.getSlots();
	}

	public get maxSlots(): number {
		return MAX_SLOTS;
	}

	public hasItem(id: number): boolean {
		return this._mgr.findItem(id) !== -1;
	}

	public countItem(id: number): number {
		let t = 0;
		for (const s of this.slots) {
			if (s.itemId === id) t += s.count;
		}
		return t;
	}

	public findItem(id: number): number {
		return this._mgr.findItem(id);
	}

	public findEmptySlot(): number {
		return this._mgr.findEmptySlot();
	}

	public toJSON(): BagSaveData {
		return {
			slots: this._mgr
				.getSlots()
				.map((s) =>
					s.itemId > 0 ? { itemId: s.itemId, count: s.count } : null,
				),
		};
	}

	public fromJSON(data: BagSaveData): void {
		for (const slot of data.slots) {
			if (slot) {
				const item = module.item.create(slot.itemId, slot.count);
				if (item) this._mgr.addItem(item);
			}
		}
	}
}
