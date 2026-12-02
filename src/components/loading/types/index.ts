import { PropType } from 'vue';
import { ExtractPublicPropsTypes } from '../../utils';

export const loadingProps = {
  /** 控制显示/隐藏，支持 v-model:active */
  active: {
    type: Boolean,
    default: false,
  },
  /** 是否全屏遮罩 */
  isFullPage: {
    type: Boolean,
    default: true,
  },
  /** 遮罩背景色（推荐 rgba 格式） */
  backgroundColor: {
    type: String,
    default: 'rgba(255, 255, 255, .3)',
  },
  /** 层级 z-index */
  zIndex: {
    type: Number,
    default: 9999,
  },
  /** 加载器名称，对应 loaders 中的导出名 */
  loader: {
    type: String,
    default: 'RotateSquare2',
  },
  /** 加载器颜色 */
  color: {
    type: String,
    default: '#000000',
  },
  /** 加载器尺寸（宽高相等） */
  size: {
    type: Number,
    default: 40,
  },
  /** 是否锁定滚动 */
  lockScroll: {
    type: Boolean,
    default: false,
  },
  /** 是否允许用户取消（ESC 或点击遮罩） */
  canCancel: {
    type: Boolean,
    default: false,
  },
  /** 取消时的回调函数 */
  onCancel: {
    type: Function as PropType<() => void>,
    default: () => {},
  },
  /** 过渡动画名称 */
  transition: {
    type: String,
    default: 'fade',
  },
} as const;

export type LoadingProps = ExtractPublicPropsTypes<typeof loadingProps>;
