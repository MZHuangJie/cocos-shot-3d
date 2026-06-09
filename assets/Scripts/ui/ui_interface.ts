import { Node } from "cc";
import { CanvasConfig, FrameConfig, PanelConfig } from "./ui_config";

export interface IUiMain {
	// ====== 初始化 ======
	init(
		canvasRoot: Node,
		canvasConfigs: CanvasConfig[],
		frameConfigs: FrameConfig[],
		panelConfigs: PanelConfig[],
	): void;

	// ====== Frame 操作 ======
	openFrame(frameId: number): Promise<void>;
	closeFrame(frameId: number): void;
	switchFramePanel(frameId: number, panelId: number): Promise<void>;

	// ====== 独立 Panel 操作 ======
	openPanel(panelId: number): Promise<void>;
	closePanel(panelId: number): void;
}
