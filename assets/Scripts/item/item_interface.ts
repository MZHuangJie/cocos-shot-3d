import { Item, ItemConfig } from "./item_config";

export interface IItemMain {
	/** 按 id 查配置 */
	getConfig(id: number): ItemConfig | undefined;

	/** 创建带数量的实例 */
	create(id: number, count?: number): Item | null;

	/** 是否可堆叠 */
	isStackable(id: number): boolean;
}
