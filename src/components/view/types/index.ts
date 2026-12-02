export const viewProps = {
  isScroll: {
    type: Boolean,
    default: false,
  },
  auditLogs: {
    type: Array<LogCenter.AuditLogResponse>,
    default: undefined,
  },
  work: {
    type: Object as PropType<Work.WorkResponse>,
    default: undefined,
  },
} as const;

export type ViewProps = ExtractPublicPropTypes<typeof viewProps>;
