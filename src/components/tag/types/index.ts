import { simplyOmit } from '@/utils/simplyOmit';
import { ExtractPublicPropsTypes } from '../../utils';
import { tagProps as props } from 'naive-ui/es/tag';
export const tagProps = {
  ...simplyOmit(props, ['checkable', 'checked']),
  name: {
    type: [String, Number] as PropType<string | number>,
  },
  tag: {
    type: String,
  },
} as const;

export type TagProps = ExtractPublicPropsTypes<typeof tagProps>;
