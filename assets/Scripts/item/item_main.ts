import { ModuleRegistry } from "../core/module";
import { IItemMain } from "./item_interface";
import { ItemMgr } from "./item_mgr";

export class ItemMain implements IItemMain {
	private _mgr: ItemMgr;

	public constructor() {
		this._mgr = new ItemMgr();
		ModuleRegistry.register("item", this);
	}

	public getConfig(id: number) {
		return this._mgr.getConfig(id);
	}

	public create(id: number, c?: number) {
		return this._mgr.create(id, c);
	}

	public isStackable(id: number) {
		return this._mgr.isStackable(id);
	}
}
