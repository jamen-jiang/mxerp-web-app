import { simplyOmit } from '@/utils/simplyOmit';
import { ExtractPublicPropsTypes } from '../../utils';
import { tabsProps as props } from 'naive-ui';
import { TabsType } from 'naive-ui/es/tabs/src/interface';
export const tabsProps = {
  ...simplyOmit(props, ['type']),
  type: {
    type: String as PropType<TabsType>,
    default: 'card',
  },
  hasDefault: {
    type: Boolean,
  },
  isNumber: {
    type: Boolean,
  },
} as const;

export type TabsProps = ExtractPublicPropsTypes<typeof tabsProps>;
