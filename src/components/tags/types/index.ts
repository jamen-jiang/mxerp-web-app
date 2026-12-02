import { createInjectionKey, ExtractPublicPropsTypes } from '../../utils';

export const tagsInjectionKey = createInjectionKey<TagsInjection>('q-tags');

export interface TagsInjection {
  valueRef: Ref<string | number | null | undefined>;
  activateTag: (value?: string | number | null) => void;
}

export const tagsProps = {
  value: {
    type: [String, Number, null] as PropType<string | number | null>,
  },
} as const;

export type TagsProps = ExtractPublicPropsTypes<typeof tagsProps>;
