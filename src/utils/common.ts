import { $t } from '@/locales';

/**
 * Transform record to option
 *
 * @example
 *   ```ts
 *   const record = {
 *     key1: 'label1',
 *     key2: 'label2'
 *   };
 *   const options = transformRecordToOption(record);
 *   // [
 *   //   { value: 'key1', label: 'label1' },
 *   //   { value: 'key2', label: 'label2' }
 *   // ]
 *   ```;
 *
 * @param record
 */
export function transformRecordToOption<T extends Record<string, string>>(record: T) {
  return Object.entries(record).map(([value, label]) => ({
    value,
    label,
  })) as CommonType.Option<keyof T, T[keyof T]>[];
}

/**
 * Translate options
 *
 * @param options
 */
export function translateOptions(options: CommonType.Option<string, App.I18n.I18nKey>[]) {
  return options.map(option => ({
    ...option,
    label: $t(option.label),
  }));
}

/**
 * Toggle html class
 *
 * @param className
 */
export function toggleHtmlClass(className: string) {
  function add() {
    document.documentElement.classList.add(className);
  }

  function remove() {
    document.documentElement.classList.remove(className);
  }

  return {
    add,
    remove,
  };
}
/**
 * 根据背景色（十六进制）计算对比文字颜色（黑或白）
 * 遵循 WCAG 2.1 相对亮度公式
 * @param hex - 颜色值，支持 #RGB 或 #RRGGBB 格式
 * @returns '#000000' 或 '#ffffff'
 */
export function getContrastColor(hex: string): string {
  // 1. 规范化十六进制：去掉 #，并补全为 6 位
  let normalized = hex.replace(/^#/, '');
  if (normalized.length === 3) {
    normalized = normalized[0] + normalized[0] + normalized[1] + normalized[1] + normalized[2] + normalized[2];
  }

  // 2. 提取 R、G、B 分量（0~255 整数）
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);

  // 3. 将 sRGB 通道值转换为线性值（公式来自 WCAG）
  const toLinear = (channel: number): number => {
    const srgb = channel / 255; // 归一化到 [0,1]
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };

  const rLin = toLinear(r);
  const gLin = toLinear(g);
  const bLin = toLinear(b);

  // 4. 计算相对亮度（加权和）
  const luminance = 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;

  // 5. 亮度 > 0.5 用黑色字，否则用白色字（阈值可根据视觉微调）
  return luminance > 0.5 ? '#000' : '#fff';
}
