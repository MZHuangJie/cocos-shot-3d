import type { info_item } from "../../Data/item/info_item";

export type ItemConfig = info_item;

/** 带数量的物品实例 */
export interface Item extends ItemConfig {
	count: number;
}
