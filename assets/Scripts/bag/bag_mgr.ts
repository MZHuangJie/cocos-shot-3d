import { Item } from "../item/item_config";
import { IBagMgr, BagSlotInfo, AddResult } from "./bag_interface";
import { MAX_SLOTS } from "./bag_config";

export class BagMgr implements IBagMgr {
	private _slots: (Item | null)[] = new Array(MAX_SLOTS).fill(null);

	public addItem(item: Item): AddResult {
		let remaining = item.count;

		if (item.maxStack > 1) {
			for (let i = 0; i < this._slots.length; i++) {
				const s = this._slots[i];
				if (s && s.id === item.id && s.count < s.maxStack) {
					const space = s.maxStack - s.count;
					const take = Math.min(space, remaining);
					s.count += take;
					remaining -= take;
					if (remaining <= 0)
						return { success: true, remaining: 0, slot: i };
				}
			}
		}

		for (let i = 0; i < this._slots.length; i++) {
			if (!this._slots[i]) {
				this._slots[i] = { ...item, count: remaining };
				return { success: true, remaining: 0, slot: i };
			}
		}

		return { success: false, remaining };
	}

	public removeItem(slot: number): Item | null {
		if (slot < 0 || slot >= this._slots.length) return null;
		const item = this._slots[slot];
		this._slots[slot] = null;
		return item;
	}

	public swapSlots(a: number, b: number): void {
		if (
			a < 0 ||
			a >= this._slots.length ||
			b < 0 ||
			b >= this._slots.length
		)
			return;
		[this._slots[a], this._slots[b]] = [this._slots[b], this._slots[a]];
	}

	public splitItem(slot: number, count: number): Item | null {
		const src = this._slots[slot];
		if (!src || src.count <= count) return null;
		const empty = this._findEmpty();
		if (empty === -1) return null;
		src.count -= count;
		this._slots[empty] = { ...src, count };
		return this._slots[empty];
	}

	public getSlots(): ReadonlyArray<BagSlotInfo> {
		return this._slots.map((s) => ({
			itemId: s ? s.id : -1,
			count: s ? s.count : 0,
		}));
	}

	public findItem(id: number): number {
		return this._slots.findIndex((s) => s && s.id === id);
	}

	public findEmptySlot(): number {
		return this._findEmpty();
	}

	private _findEmpty(): number {
		return this._slots.findIndex((s) => s === null);
	}
}
