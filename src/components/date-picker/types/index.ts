import { ExtractPublicPropsTypes } from '../../utils';
export const qDatePickerProps = {
  start: {
    type: [Date, String, null] as PropType<Date | string | null>,
  },
  end: {
    type: [Date, String, null] as PropType<Date | string | null>,
  },
} as const;

export type QDatePickerProps = ExtractPublicPropsTypes<typeof qDatePickerProps>;
