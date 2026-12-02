import { simplyOmit } from '@/utils/simplyOmit';
import { switchProps as props } from 'naive-ui';
import { ExtractPublicPropsTypes } from '../../utils';

export const switchProps = {
  ...simplyOmit(props, ['round']),
  round: {
    type: Boolean,
    default: false,
  },
} as const;

export type SwitchProps = ExtractPublicPropsTypes<typeof switchProps>;
