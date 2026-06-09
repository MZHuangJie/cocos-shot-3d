import { Node } from "cc";

import type { info_canvas } from "../../Data/info_canvas";
import type { info_frame } from "../../Data/info_frame";
import type { info_panel } from "../../Data/info_panel";

export * as CanvasConst from "../../Data/info_canvas";
export * as PanelConst from "../../Data/info_panel_const";

// 类型别名
export type CanvasConfig = info_canvas;
export type FrameConfig = info_frame;
export type PanelConfig = info_panel;

// ====== Frame 实例状态 ======
export interface FrameInstance {
	config: FrameConfig;
	node: Node;
	currentPanelId: number;
	currentPanelNode: Node | null;
}
