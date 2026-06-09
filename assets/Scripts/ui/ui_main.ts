import { Node } from "cc";
import { ModuleRegistry } from "../core/module";
import { IUiMain } from "./ui_interface";
import { CanvasConfig, FrameConfig, PanelConfig } from "./ui_config";
import { UiManager } from "./ui_manager";

export class UiMain implements IUiMain {
	private _mgr: UiManager;

	public constructor() {
		ModuleRegistry.register("ui", this);
	}

	public init(
		canvasRoot: Node,
		canvasConfigs: CanvasConfig[],
		frameConfigs: FrameConfig[],
		panelConfigs: PanelConfig[],
	): void {
		this._mgr = new UiManager(
			canvasRoot,
			canvasConfigs,
			frameConfigs,
			panelConfigs,
		);
	}

	// ====== Frame ======
	public openFrame(id: number) {
		return this._mgr.openFrame(id);
	}

	public closeFrame(id: number) {
		this._mgr.closeFrame(id);
	}

	public switchFramePanel(frameId: number, panelId: number) {
		return this._mgr.switchFramePanel(frameId, panelId);
	}

	// ====== 独立 Panel ======
	public openPanel(id: number) {
		return this._mgr.openPanel(id);
	}

	public closePanel(id: number) {
		this._mgr.closePanel(id);
	}
}
