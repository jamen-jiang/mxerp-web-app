import { MaybeArray } from 'naive-ui/es/_utils';
import { ExtractPublicPropsTypes } from '../../utils';

export type AttributeItemValue = {
  attributeItemValue?: string | null;
  customValue?: string | null;
};

export const attributeFormProps = {
  value: {
    type: Object as PropType<Record<string, any> | null>,
  },
  attributes: {
    type: Array as PropType<Array<BasicData.AttributeResponse>>,
  },
  disabled: {
    type: Boolean,
  },
  onUpdateValue: {
    type: [Function, Array] as PropType<MaybeArray<(value: Record<string, any>) => void>>,
  },
  'onUpdate:value': {
    type: [Function, Array] as PropType<MaybeArray<(value: Record<string, any>) => void>>,
  },
} as const;

export type AttributeFormProps = ExtractPublicPropsTypes<typeof attributeFormProps>;
