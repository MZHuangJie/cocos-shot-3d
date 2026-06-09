import { get_item_cfg } from "../../Data/item/info_item";
import { ItemConfig, Item } from "./item_config";
import { IItemMain } from "./item_interface";

export class ItemMgr implements IItemMain {
	public getConfig(id: number): ItemConfig | undefined {
		return get_item_cfg(id);
	}

	public create(id: number, count: number = 1): Item | null {
		const cfg = this.getConfig(id);
		return cfg ? { ...cfg, count } : null;
	}

	public isStackable(id: number): boolean {
		const cfg = this.getConfig(id);
		return cfg ? cfg.maxStack > 1 : false;
	}
}
