import { resources, Prefab, instantiate, Node } from "cc";
import {
	CanvasConfig,
	FrameConfig,
	PanelConfig,
	FrameInstance,
} from "./ui_config";

export class UiManager {
	private _canvasMap: Map<number, CanvasConfig> = new Map();
	private _frameMap: Map<number, FrameConfig> = new Map();
	private _panelMap: Map<number, PanelConfig> = new Map();

	private _layerRoots: Map<number, Node> = new Map(); // Canvas 节点
	private _activeFrames: Map<number, FrameInstance> = new Map();
	private _activePanels: Map<number, Node> = new Map();

	private _prefabCache: Map<string, Prefab> = new Map();
	private _nodePool: Map<string, Node> = new Map();

	public constructor(
		canvasRoot: Node,
		canvasConfigs: CanvasConfig[],
		frameConfigs: FrameConfig[],
		panelConfigs: PanelConfig[],
	) {
		// 缓存配置表
		canvasConfigs.forEach((c) => this._canvasMap.set(c.id, c));
		frameConfigs.forEach((f) => this._frameMap.set(f.id, f));
		panelConfigs.forEach((p) => this._panelMap.set(p.id, p));

		// 建立 Canvas → 节点 映射
		for (const child of canvasRoot.children) {
			for (const [id, cfg] of this._canvasMap) {
				if (child.name === cfg.name) {
					this._layerRoots.set(id, child);
					break;
				}
			}
		}
	}

	// =============================================
	//  Frame 操作
	// =============================================
	public async openFrame(frameId: number): Promise<void> {
		const frameCfg = this._frameMap.get(frameId);
		if (!frameCfg) return;

		// 1. 跨 Canvas 互斥
		const canvas = this._canvasMap.get(frameCfg.canvasId)!;
		for (const muteId of canvas.muteCanvas) this._closeCanvas(muteId);

		// 2. 动态加载 Frame Prefab
		const node = await this._loadNode(frameCfg.prefabPath);
		node.setParent(this._layerRoots.get(canvas.id)!);
		node.setSiblingIndex(frameCfg.index);

		// 3. 加载默认 Panel 到 ContentArea
		let panelNode: Node | null = null;
		if (frameCfg.defaultPanelId) {
			panelNode = await this._loadPanelInto(
				frameCfg.defaultPanelId,
				node.getChildByName("ContentArea")!,
			);
		}

		// 4. 注册
		this._activeFrames.set(frameId, {
			config: frameCfg,
			node,
			currentPanelId: frameCfg.defaultPanelId,
			currentPanelNode: panelNode,
		});
	}

	public closeFrame(frameId: number): void {
		const frame = this._activeFrames.get(frameId);
		if (!frame) return;
		frame.currentPanelNode?.removeFromParent();
		frame.node.removeFromParent();
		this._activeFrames.delete(frameId);
	}

	// =============================================
	//  Frame 内 Panel 切换
	// =============================================
	public async switchFramePanel(
		frameId: number,
		panelId: number,
	): Promise<void> {
		const frame = this._activeFrames.get(frameId);
		if (!frame) return;

		// 检查 panel 是否属于该 Frame
		if (!frame.config.panels.includes(panelId)) {
			console.warn(`Panel ${panelId} 不属于 Frame ${frameId}`);
			return;
		}

		// 卸载旧 Panel
		if (frame.currentPanelNode) frame.currentPanelNode.removeFromParent();

		// 加载新 Panel
		const contentArea = frame.node.getChildByName("ContentArea")!;
		const panelNode = await this._loadPanelInto(panelId, contentArea);

		frame.currentPanelId = panelId;
		frame.currentPanelNode = panelNode;
	}

	// =============================================
	//  独立 Panel 操作（不属于 Frame 的）
	// =============================================
	public async openPanel(
		panelId: number,
		params?: Record<string, unknown>,
	): Promise<void> {
		const panelCfg = this._panelMap.get(panelId);
		if (!panelCfg || !panelCfg.canvasId) return;

		const canvas = this._canvasMap.get(panelCfg.canvasId)!;

		// 1. 跨 Canvas 互斥
		for (const muteId of canvas.muteCanvas) this._closeCanvas(muteId);

		// 2. 同 Canvas 内 Panel 互斥
		for (const mutePanelId of panelCfg.mutePanels)
			this.closePanel(mutePanelId);

		// 3. 加载
		const node = await this._loadNode(panelCfg.prefabPath);
		node.setParent(this._layerRoots.get(canvas.id)!);
		node.setSiblingIndex(panelCfg.index ?? 0);

		// 4. 传参
		if (params && "setParams" in node) {
			(node as { setParams(p: Record<string, unknown>): void }).setParams(
				params,
			);
		}

		this._activePanels.set(panelId, node);
	}

	public closePanel(panelId: number): void {
		const node = this._activePanels.get(panelId);
		if (!node) return;
		node.removeFromParent();
		this._activePanels.delete(panelId);
	}

	// =============================================
	//  内部方法
	// =============================================
	/** 关闭指定 Canvas 上的所有 Frame */
	private _closeCanvas(canvasId: number): void {
		for (const [frameId, frame] of this._activeFrames) {
			if (frame.config.canvasId === canvasId) this.closeFrame(frameId);
		}
		// 也要关掉挂在该 Canvas 上的独立 Panel
		for (const [panelId] of this._activePanels) {
			const cfg = this._panelMap.get(panelId);
			if (cfg?.canvasId === canvasId) this.closePanel(panelId);
		}
	}

	/** 加载 Prefab 并实例化为 Node（带缓存） */
	private async _loadNode(prefabPath: string): Promise<Node> {
		// 从对象池取
		if (this._nodePool.has(prefabPath)) {
			const n = this._nodePool.get(prefabPath)!;
			n.active = true;
			return n;
		}

		// 首次加载 Prefab
		let prefab = this._prefabCache.get(prefabPath);
		if (!prefab) {
			prefab = await new Promise<Prefab>((resolve, reject) => {
				resources.load(prefabPath, Prefab, (err, p) =>
					err ? reject(err) : resolve(p),
				);
			});
			this._prefabCache.set(prefabPath, prefab);
		}

		const node = instantiate(prefab);
		this._nodePool.set(prefabPath, node);
		return node;
	}

	/** 加载 Panel 并挂到指定父节点下 */
	private async _loadPanelInto(panelId: number, parent: Node): Promise<Node> {
		const panelCfg = this._panelMap.get(panelId)!;
		const node = await this._loadNode(panelCfg.prefabPath);
		node.setParent(parent);
		node.active = true;
		return node;
	}
}
