declare namespace Work {
  interface WorkResponse extends Base.Response {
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
    finishedOn?: Date | null;
    workLogs: Array<WorkLogResponse>;
  }
  interface WorkLogResponse {
    id?: number | null;
    workId?: number | null;
    taskName?: string | null;
    handlerId?: string | null;
    handlerName?: string | null;
    status?: string | null;
    remark?: string | null;
    handledOn?: Date | null;
  }
  interface WorkRequest extends Base.PageRequest {
    type: string;
    status: string;
    name: string | null;
    businessType: string | null;
    businessNumber: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
  }
}
