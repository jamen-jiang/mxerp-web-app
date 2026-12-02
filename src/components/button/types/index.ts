import { simplyOmit } from '@/utils/simplyOmit';
import { ButtonSize, ButtonType, buttonProps as props } from 'naive-ui';
import { ExtractPublicPropsTypes } from '../../utils';

export type QButtonType = 'print' | 'import' | 'export' | 'danger';

export const buttonProps = {
  ...simplyOmit(props, ['type', 'size', 'strong']),
  licenses: {
    type: [String, Array] as PropType<string | Array<string>>,
  },
  icon: {
    type: String,
  },
  type: {
    type: String as PropType<ButtonType | QButtonType>,
    default: 'default',
  },
  size: {
    type: String as PropType<ButtonSize>,
    default: 'small',
  },
  strong: {
    type: Boolean,
    default: true,
  },
} as const;

export type ButtonProps = ExtractPublicPropsTypes<typeof buttonProps>;
