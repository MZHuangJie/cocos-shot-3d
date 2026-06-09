import { _decorator, Component, Node, director } from "cc";
import { UiMain } from "../ui/ui_main";
import { BagMain } from "../bag/bag_main";
import { ItemMain } from "../item/item_main";
import canvasConfigs from "../../Data/info_canvas";
import frameConfigs from "../../Data/info_frame";
import panelConfigs from "../../Data/info_panel";

const { ccclass, property } = _decorator;

@ccclass("game_manager")
export class game_manager extends Component {
	@property(Node)
	public canvasRoot: Node = null!;

	public onLoad() {
		director.addPersistRootNode(this.node);

		// 初始化所有模块（构造函数自动注册到 Module）
		new UiMain();
		new BagMain();
		new ItemMain();
		// ...

		// UiManager 需要 Canvas 节点 → 延迟初始化（配置数据同步导入）
		module.ui.init(
			this.canvasRoot,
			Object.values(canvasConfigs),
			Object.values(frameConfigs),
			Object.values(panelConfigs),
		);
	}
}
