// auto-generated — 分表管理器
// import { get_item_cfg } from './info_item';
// const item = get_item_cfg(150);

export interface info_item {
  id: number;
  name: string;
  type_: number;
  attack: number;
  quality: number;
  icon: number;
  maxStack: number;
  desc: string;
  sellPrice: number;
}

import s1_10 from './info_item_1_10';

const _data: Record<string, info_item> = {
  ...s1_10,
};

export function get_item_cfg(id: number): info_item | undefined {
  return _data[String(id)];
}
