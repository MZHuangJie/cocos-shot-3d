/*
本模块的目的是解决模块耦合问题，不用find('Canvas/xxx')?.getComponent(...)，直接使用module.bag.addItem(item_id)实现模块解耦
此处导入各模块的interface文件
import { IEquipMain } from '../Equip/equip_interface';
*/
import { IBagMain } from "../bag/bag_interface";
import { IUiMain } from "../ui/ui_interface";
import { ItemMain } from "../item/item_main";

export interface IModuleRegistry {
	readonly bag: IBagMain;
	readonly ui: IUiMain;
	readonly item: ItemMain;
}

class ModuleRegistry implements IModuleRegistry {
	// 🔥 静态存储——静态 register 写入，getter 读取同一份数据
	private static _bag: IBagMain;
	private static _ui: IUiMain;
	private static _item: ItemMain;

	public get bag() {
		return ModuleRegistry._bag;
	}

	public get ui() {
		return ModuleRegistry._ui;
	}

	public get item() {
		return ModuleRegistry._item;
	}

	public static register<K extends keyof IModuleRegistry>(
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
