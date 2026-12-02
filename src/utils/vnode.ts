import { VNode, isVNode, Slots, VNodeChild } from 'vue';

type VNodeTextInput =
  | VNode
  | string
  | number
  | boolean
  | null
  | undefined
  | VNodeTextInput[]
  | VNodeChild
  | Slots;          // 使用 Slots 类型

/**
 * 从 VNode 或其 children 中递归提取纯文本
 */
export function getTextFromVNode(node: VNodeTextInput): string {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (typeof node === 'boolean') return '';

  if (Array.isArray(node)) {
    return node.map(child => getTextFromVNode(child)).join('');
  }

  if (isVNode(node)) {
    // node.children 可能是 Slots 类型，直接递归即可
    return getTextFromVNode(node.children as any);
  }

  // 处理 Slots 对象（例如 { default: () => VNode[] }）
  if (typeof node === 'object' && node !== null) {
    // 优先处理 default 插槽
    if (typeof node.default === 'function') {
      const content = node.default();
      return getTextFromVNode(content);
    }
    // 处理其他具名插槽（取第一个非空结果）
    for (const key in node) {
      const slotFn = node[key];
      if (typeof slotFn === 'function') {
        const content = slotFn();
        return getTextFromVNode(content);
      }
    }
  }

  return '';
}
