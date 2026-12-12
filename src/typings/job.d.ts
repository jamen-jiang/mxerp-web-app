declare namespace Job {
  interface JobRequest extends Base.PagedResultRequestDto {
    name: string | null;
  }
  interface JobDto extends Base.AuditedEntityDto {
    name?: string | null;
    beanName?: string | null;
    methodName?: string | null;
    cron?: string | null;
    remark?: string | null;
    jobId?: string | null;
    nextTime?: string | null;
  }
}
