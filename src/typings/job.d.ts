declare namespace Job {
  interface JobRequest extends Base.PageRequest {
    name: string | null;
  }
  interface JobResponse extends Base.Response {
    name?: string | null;
    beanName?: string | null;
    methodName?: string | null;
    cron?: string | null;
    remark?: string | null;
    isEnable?: boolean;
    nextTime?: string | null;
  }
}
