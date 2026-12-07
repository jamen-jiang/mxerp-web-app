import { ExtractPublicPropsTypes } from '../../utils';
export const importFormProps = {
  export: {
    type: Function as PropType<() => void>,
  },
  import: {
    type: Function as PropType<(file: File) => Promise<Base.ApiResult<Array<Base.OperationResultDto>>>>,
    default: () => {},
  },
  title: {
    type: String,
    default: '导入',
  },
  buttonName: {
    type: String,
    default: '导入',
  },
} as const;

export type ImportFormProps = ExtractPublicPropsTypes<typeof importFormProps>;
