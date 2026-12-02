export const viewProps = {
  isScroll: {
    type: Boolean,
    default: false,
  },
  auditLogs: {
    type: Array<LogCenter.AuditLogDto>,
    default: undefined,
  },
  work: {
    type: Object as PropType<Work.WorkDto>,
    default: undefined,
  },
} as const;

export type ViewProps = ExtractPublicPropTypes<typeof viewProps>;
