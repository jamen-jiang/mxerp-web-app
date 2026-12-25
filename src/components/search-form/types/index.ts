import { FormItemGiProps } from 'naive-ui';
import { MaybeArray } from 'naive-ui/es/_utils';
import { IsAny, Paths } from 'type-fest';
import { ExtractPublicPropsTypes } from '../../utils';
export type Recordable<T = any> = Record<string, T>;
export type ComponentType = 'Text' | 'Number' | 'NumberRange' | 'Select' | 'DatePicker' | 'Radio' | 'TreeSelect' | 'Attribute' | 'SpecAttribute';
export interface FormSchema<T = any> extends Omit<FormItemGiProps, 'labelProps'> {
  field: IsAny<T> extends true ? string | [string, string] : Paths<T> | [Paths<T>, Paths<T>];
  type: ComponentType;
  componentProps?: object | (() => object);
  vif?: (value: T) => boolean;
}
export type FormSchemas<T = any> = FormSchema<T>[];
export const searchFormProps = {
  form: {
    type: Object as PropType<Recordable>,
    default: {},
  },
  schemas: {
    type: Array as PropType<FormSchemas<any>>,
    default: [],
  },
  search: {
    type: Function as PropType<() => Promise<void>>,
    default: () => Promise<void>,
  },
  initShowLength: {
    type: Number,
    default: 4,
  },
  onUpdateForm: {
    type: [Function, Array] as PropType<MaybeArray<(form: any) => void>>,
  },
  'onUpdate:form': {
    type: [Function, Array] as PropType<MaybeArray<(form: any) => void>>,
  },
} as const;

export type SearchFormProps = ExtractPublicPropsTypes<typeof searchFormProps>;

export const searchFormItemProps = {
  schema: {
    type: {} as PropType<FormSchema<any>>,
    default: {},
  },
  record: {
    type: Object as PropType<Recordable>,
    default: {},
  },
} as const;
export type SearchFormItemProps = ExtractPublicPropsTypes<typeof searchFormItemProps>;

export const attributeSearchFormItemProps = {
  schema: {
    type: {} as PropType<FormSchema<any>>,
    default: {},
  },
  record: {
    type: Object as PropType<Recordable>,
    default: {},
  },
  attribute: {
    type: Object as PropType<BasicData.AttributeDto>,
    default: {},
  },
} as const;
export type AttributeSearchFormItemProps = ExtractPublicPropsTypes<typeof attributeSearchFormItemProps>;

export const specAttributeSearchFormItemProps = {
  schema: {
    type: {} as PropType<FormSchema<any>>,
    default: {},
  },
  record: {
    type: Object as PropType<Recordable>,
    default: {},
  },
  attribute: {
    type: Object as PropType<BasicData.SpecAttributeDto>,
    default: {},
  },
} as const;
export type SpecAttributeSearchFormItemProps = ExtractPublicPropsTypes<typeof specAttributeSearchFormItemProps>;
