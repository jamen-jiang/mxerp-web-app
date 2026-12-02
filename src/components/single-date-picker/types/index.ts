import { ExtractPublicPropsTypes } from '../../utils';
export const singleDatePicker = {
  date: {
    type: [Date, String, null] as PropType<Date | string | null>,
  },
} as const;

export type SingleDatePicker = ExtractPublicPropsTypes<typeof singleDatePicker>;
