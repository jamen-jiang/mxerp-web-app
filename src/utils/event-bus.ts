import mitt from 'mitt';
import { onMounted, onUnmounted, onActivated, onDeactivated } from 'vue';

// ==================== 1. 定义事件映射 ====================
export interface EventMap {
  //message: string;
  //'user-login': { userId: string; name: string; timestamp?: number };
  //产品变更
  'spu-change': void;
  //Sku变更
  'sku-change': void;
  //属性变更
  'attribute-change': void;
  //规格属性变更
  'spec-attribute-change': void;
  //产品品牌变更
  'spu-brand-change': void;
  //单位变更
  'unit-change': void;
  //税率变更
  'tax-rate-change': void;
  //门店变更
  'store-change': void;
  //公司变更
  'company-change': void;
  //字典变更
  'dictionary-change': void;
  //供应商变更
  'supplier-change': void;
  //仓库变更
  'warehouse-change': void;
  //仓位变更
  'position-change': void;
  //销售产品变更
  'sales-spu-change': void;
  //销售Sku变更
  'sales-sku-change': void;
  //客人产品变更
  'customer-spu-change': void;
  //直径变更
  'diameter-change': void;
  //员工变更
  'employee-change': void;
  //品牌变更
  'brand-change': void;
  //工序变更
  'process-change': void;
  //工作步骤变更
  'work-step-change': void;
  //散镜订单工作步骤变更
  'retail-order-work-step-change': void;
  //币种变更
  'currency-change': void;
  //销售产品其他分配项变更
  'sales-spu-other-assign-item-change': void;
  //批量订单变更
  'bulk-order-change': void;
  //批量订单项添加出库批次
  'bulk-order-item-add-leave-stock-batch': void;
  //批量订单项添加采购批次
  'bulk-order-item-add-purchase-batch': void;
  //批量订单项分配
  'bulk-order-item-assign': void;
  //申购单变更
  'purchase-requisition-order-change': void;
  //申购单添加出库批次
  'purchase-requisition-order-add-leave-stock-batch': void;
  //申购单添加采购批次
  'purchase-requisition-order-add-purchase-batch': void;
  //申购单分配
  'purchase-requisition-order-assign': void;
  //入库单变更
  'enter-stock-order-change': void;
  //出库单变更
  'leave-stock-order-change': void;
  //采购批次生成采购单
  'purchase-batch-generate-purchase-order': void;
  //'data-update': { id: number; content: string };
}

// ==================== 2. 自定义类型安全的 Emitter（完全模仿 mitt 的 Emitter） ====================
type Handler<T = unknown> = (event: T) => void;
type WildcardHandler<T = Record<string, unknown>> = (type: keyof T, event: T[keyof T]) => void;
type EventHandlerMap<T> = Map<keyof T, Array<Handler<T[keyof T]>>>;

export interface TypedEmitter {
  all: EventHandlerMap<EventMap>;
  on<Key extends keyof EventMap>(type: Key, handler: Handler<EventMap[Key]>): void;
  on(type: '*', handler: WildcardHandler<EventMap>): void;
  off<Key extends keyof EventMap>(type: Key, handler?: Handler<EventMap[Key]>): void;
  off(type: '*', handler: WildcardHandler<EventMap>): void;
  emit<Key extends keyof EventMap>(type: Key, event: EventMap[Key]): void;
  emit<Key extends keyof EventMap>(type: undefined extends EventMap[Key] ? Key : never): void;
}

// ==================== 3. 创建 mitt 实例并断言为 TypedEmitter ====================
export const emitter = mitt() as unknown as TypedEmitter;

// ==================== 4. 辅助函数（全部类型安全） ====================

/**
 * 一次性监听
 */
export function once<K extends keyof EventMap>(event: K, handler: (payload: EventMap[K]) => void): void {
  const wrappedHandler = (payload: EventMap[K]) => {
    handler(payload);
    emitter.off(event, wrappedHandler);
  };
  emitter.on(event, wrappedHandler);
}

/**
 * 安全注册（先移除再添加）
 */
export function safeRegister<K extends keyof EventMap>(event: K, handler: (payload: EventMap[K]) => void): void {
  emitter.off(event, handler);
  emitter.on(event, handler);
}

/**
 * 移除指定事件的所有监听器
 */
export function clearEvent<K extends keyof EventMap>(event: K): void {
  emitter.all.delete(event);
}

/**
 * 移除所有监听器
 */
export function clearAll(): void {
  emitter.all.clear();
}

/**
 * 基础版组合式函数（自动注册/注销）
 */
export function useEventBus<K extends keyof EventMap>(event: K, handler: (payload: EventMap[K]) => void): void {
  onMounted(() => {
    emitter.on(event, handler);
  });
  onUnmounted(() => {
    emitter.off(event, handler);
  });
}

/**
 * 支持 keep-alive 的组合式函数
 */
export function useKeepAliveEventBus<K extends keyof EventMap>(event: K, handler: (payload: EventMap[K]) => void): void {
  onActivated(() => {
    emitter.on(event, handler);
  });
  onDeactivated(() => {
    emitter.off(event, handler);
  });
}
