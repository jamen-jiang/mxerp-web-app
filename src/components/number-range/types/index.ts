export const qNumberRangeProps = {
  start: {
    type: [Number, null] as PropType<number | null>,
  },
  end: {
    type: [Number, null] as PropType<number | null>,
  },
} as const;

export type QNumberRangeProps = ExtractPublicPropTypes<typeof qNumberRangeProps>;
