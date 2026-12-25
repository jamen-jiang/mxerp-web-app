import { MaybeArray } from 'naive-ui/es/_utils';
import { ExtractPublicPropsTypes } from '../../utils';

export const specAttributeFormProps = {
  value: {
    type: Object as PropType<BasicData.SpecAttributesDto | null>,
  },
  attributes: {
    type: Array as PropType<Array<BasicData.SpecAttributeDto>>,
  },
  disabled: {
    type: Boolean,
  },
  onUpdateValue: {
    type: [Function, Array] as PropType<MaybeArray<(value: BasicData.SpecAttributesDto) => void>>,
  },
  'onUpdate:value': {
    type: [Function, Array] as PropType<MaybeArray<(value: BasicData.SpecAttributesDto) => void>>,
  },
} as const;

export type SpecAttributeFormProps = ExtractPublicPropsTypes<typeof specAttributeFormProps>;
