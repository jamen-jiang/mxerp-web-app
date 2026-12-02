import { ExtractPublicPropsTypes } from '../../utils';
export const radioProps = {
  value: {
    type: [Boolean, null] as PropType<boolean | null>,
    default: null,
  },
} as const;

export type RadioProps = ExtractPublicPropsTypes<typeof radioProps>;
