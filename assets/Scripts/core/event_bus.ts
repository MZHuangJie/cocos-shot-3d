type Handler = (...args: unknown[]) => void;

interface Listener {
	handler: Handler;
	ctx: unknown; // 回调的 this 绑定
	once: boolean; // 是否只触发一次
}

export class EventBus {
	private static _map = new Map<string, Listener[]>();

	// ====== 监听 ======

	/** 绑定事件 */
	public static on(event: string, handler: Handler, ctx?: unknown): void {
		const list = EventBus._getOrCreate(event);
		list.push({ handler, ctx, once: false });
	}

	/** 只触发一次的监听 */
	public static once(event: string, handler: Handler, ctx?: unknown): void {
		const list = EventBus._getOrCreate(event);
		list.push({ handler, ctx, once: true });
	}

	/** 取消绑定（必须传入同一个 handler 引用） */
	public static off(event: string, handler: Handler, ctx?: unknown): void {
		const list = EventBus._map.get(event);
		if (!list) return;
		const idx = list.findIndex(
			(l) => l.handler === handler && l.ctx === ctx,
		);
		if (idx >= 0) list.splice(idx, 1);
	}

	/** 取消某个事件的所有监听 */
	public static offAll(event: string): void {
		EventBus._map.delete(event);
	}

	// ====== 发射 ======
	/** 发射事件 */
	public static emit(event: string, ...args: unknown[]): void {
		const list = EventBus._map.get(event);
		if (!list) return;

		// 复制一份再遍历，防止回调里修改 list
		const copy = [...list];
		for (const l of copy) {
			l.handler.call(l.ctx, ...args);
		}

		// 清理 once 监听
		for (let i = list.length - 1; i >= 0; i--) {
			if (list[i].once) list.splice(i, 1);
		}
	}

	// ====== 调试 ======
	/** 列出所有事件 */
	public static debug(): Record<string, number> {
		const result: Record<string, number> = {};
		EventBus._map.forEach((v, k) => (result[k] = v.length));
		return result;
	}

	/** 清空所有事件 */
	public static clear(): void {
		EventBus._map.clear();
	}

	// ====== 内部 ======
	private static _getOrCreate(event: string): Listener[] {
		let list = EventBus._map.get(event);
		if (!list) {
			list = [];
			EventBus._map.set(event, list);
		}
		return list;
	}
}
