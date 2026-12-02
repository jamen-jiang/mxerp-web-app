import { simplyOmit } from '@/utils/simplyOmit';
import { selectProps as props } from 'naive-ui';
import { ExtractPublicPropsTypes } from '../../utils';

export const selectProps = {
  ...simplyOmit(props, ['onScroll', 'clearable', 'filterable', 'onSearch', 'onBlur']),
  onSearch: Function as PropType<(str?: string) => void>,
  onScroll: Function as PropType<() => void>,
  clearable: {
    type: Boolean,
    default: true,
  },
  filterable: {
    type: Boolean,
    default: true,
  },
} as const;

export type SelectProps = ExtractPublicPropsTypes<typeof selectProps>;
