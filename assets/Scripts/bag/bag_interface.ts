import { Item } from "../item/item_config";

export interface IBagMain {
	addItem(item: Item): AddResult;
	removeItem(slot: number): Item | null;
	swapSlots(a: number, b: number): void;
	splitItem(slot: number, count: number): Item | null;

	readonly slots: ReadonlyArray<BagSlotInfo>;
	readonly maxSlots: number;
	hasItem(id: number): boolean;
	countItem(id: number): number;
	findItem(id: number): number;
	findEmptySlot(): number;

	toJSON(): BagSaveData;
	fromJSON(data: BagSaveData): void;
}

export interface BagSlotInfo {
	itemId: number;
	count: number;
}

export interface AddResult {
	success: boolean;
	remaining: number;
	slot?: number;
}

export interface BagSaveData {
	slots: ({ itemId: number; count: number } | null)[];
}

export interface IBagMgr {
	addItem(item: Item): AddResult;
	removeItem(slot: number): Item | null;
	swapSlots(a: number, b: number): void;
	splitItem(slot: number, count: number): Item | null;
	getSlots(): ReadonlyArray<BagSlotInfo>;
	findItem(id: number): number;
	findEmptySlot(): number;
}
