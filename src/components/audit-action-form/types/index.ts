import { ExtractPublicPropsTypes } from '../../utils';
export const auditActionFormProps = {
  export: {
    type: Function as PropType<() => void>,
  },
  auditAction: {
    type: Function as PropType<(ids: Array<number>, remark: string) => Promise<any>>,
    default: () => {},
  },
  title: {
    type: String,
    required: true,
  },
  licenses: {
    type: [String, Array] as PropType<string | Array<string>>,
    required: true,
  },
} as const;

export type AuditActionFormProps = ExtractPublicPropsTypes<typeof auditActionFormProps>;
