declare namespace Work {
  interface WorkDto extends Base.AuditedEntityDto {
    businessOrderNumber: any;
    businessOrderId: any;
    workflowId?: string | null;
    name?: string | null;
    businessType?: string | null;
    businessId?: number | null;
    businessNumber?: string | null;
    currentTask?: string | null;
    currentTaskAssigner?: string | null;
    status?: string | null;
    finishedTime?: Date | null;
    workLogs: Array<WorkLogDto>;
  }
  interface WorkLogDto {
    id?: number | null;
    workId?: number | null;
    taskName?: string | null;
    handlerId?: string | null;
    handler?: string | null;
    status?: string | null;
    remark?: string | null;
    handledTime?: Date | null;
  }
  interface WorkRequest extends Base.PagedResultRequestDto {
    type: string;
    status: string;
    name: string | null;
    businessType: string | null;
    businessNumber: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
  }
}
