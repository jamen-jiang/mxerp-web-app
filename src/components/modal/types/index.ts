import { simplyOmit } from '@/utils/simplyOmit';
import { modalProps as props } from 'naive-ui/es/modal';
import { ExtractPublicPropsTypes } from '../../utils';
export const modalProps = {
  ...simplyOmit(props, ['headerStyle', 'footerStyle', 'contentStyle', 'preset', 'segmented', 'maskClosable', 'draggable']),
  width: {
    type: [Number, String] as PropType<number | string>,
    default: '25%',
  },
  height: {
    type: [Number, String] as PropType<number | string>,
    default: 'auto',
  },
  maskClosable: {
    type: Boolean,
    default: false,
  },
  draggable: {
    type: Boolean,
    default: true,
  },
  isScroll: {
    type: Boolean,
    default: true,
  },
  preset: {
    type: String as PropType<'confirm' | 'dialog' | 'card'>,
    default: 'card',
  },
  segmented: {
    type: Boolean,
    default: true,
  },
  showFullscreen: {
    type: Boolean,
    default: true,
  },
  isDefaultFullscreen: {
    type: Boolean,
    default: false,
  },
} as const;
export type ModalProps = ExtractPublicPropsTypes<typeof modalProps>;
