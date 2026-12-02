declare namespace LogCenter {
  interface OperationLogRequest extends Base.PageRequest {
    traceId: string | null;
    userName: string | null;
    apiModule: string | null;
    apiName: string | null;
    startedOn: Date | null;
    endedOn: Date | null;
    isSuccess: boolean | null;
  }
  interface OperationLogResponse {
    id: number | null;
    traceId: string | null;
    userName: string | null;
    startedOn?: Date | null;
    endedOn?: Date | null;
    elapsedMilliseconds: number | null;
    apiModule: string | null;
    apiName: string | null;
    apiUrl: string | null;
    apiMethod: string | null;
    ip?: string | null;
    city?: string | null;
    userAgent?: string | null;
    browser?: string | null;
    os?: string | null;
    request?: string | null;
    hasRequest?: boolean;
    response?: string | null;
    hasResponse?: boolean;
    isSuccess: boolean;
    errorMessage?: string | null;
    hasErrorMessage?: boolean;
    exception?: string | null;
    hasException?: boolean;
  }
  interface CommandLogRequest extends Base.PageRequest {
    traceId: string | null;
    userName: string | null;
    apiModule: string | null;
    apiName: string | null;
    name: string | null;
    typeName: string | null;
    startedOn: Date | null;
    endedOn: Date | null;
    isSuccess: boolean | null;
  }
  interface CommandLogResponse {
    id: number | null;
    traceId: string | null;
    userName: string | null;
    startedOn?: Date | null;
    endedOn?: Date | null;
    elapsedMilliseconds: number | null;
    apiModule?: string | null;
    apiName?: string | null;
    apiUrl?: string | null;
    name: string | null;
    typeName: string | null;
    request?: string | null;
    hasRequest?: boolean;
    response?: string | null;
    hasResponse?: boolean;
    isSuccess: boolean;
    errorMessage?: string | null;
    hasErrorMessage?: boolean;
    exception?: string | null;
    hasException?: boolean;
  }
  interface SignInLogRequest extends Base.PageRequest {
    type: string | null;
    userCode: string | null;
    userName: string | null;
    startedOn: Date | null;
    endedOn: Date | null;
    isSuccess: boolean | null;
  }
  interface SignInLogResponse {
    id: number | null;
    type: string | null;
    userCode: string | null;
    userName: string | null;
    startedOn?: Date | null;
    endedOn?: Date | null;
    elapsedMilliseconds: number | null;
    ip?: string | null;
    city?: string | null;
    userAgent?: string | null;
    browser?: string | null;
    os?: string | null;
    request?: string | null;
    response?: string | null;
    isSuccess: boolean;
    errorMessage?: string | null;
    exception?: string | null;
  }
  interface SystemLogRequest extends Base.PageRequest {
    level: string | null;
    timeStampStart: Date | null;
    timeStampEnd: Date | null;
  }
  interface SystemLogResponse {
    id: number | null;
    level: string | null;
    message: string | null;
    messageTemplate?: string | null;
    exception?: string | null;
    properties?: string | null;
    timeStamp?: Date | null;
  }
  interface ExternalOrderLogRequest extends Base.PageRequest {
    type: string | null;
    userName: string | null;
    hkNumber: string | null;
    documentaryBarCode: string | null;
    customerOrderNumber: string | null;
    customerPONumber: string | null;
    orderRef: string | null;
    customerSerialNumber: string | null;
    startedOn: Date | null;
    endedOn: Date | null;
    isSuccess: boolean | null;
  }
  interface ExternalOrderLogResponse {
    id: number | null;
    type: string | null;
    userName: string | null;
    startedOn?: Date | null;
    endedOn?: Date | null;
    elapsedMilliseconds: number | null;
    hkNumber: string | null;
    documentaryBarCode: string | null;
    customerOrderNumber: string | null;
    customerPONumber: string | null;
    orderRef: string | null;
    customerSerialNumber: string | null;
    apiUrl: string | null;
    apiMethod: string | null;
    ip?: string | null;
    city?: string | null;
    userAgent?: string | null;
    browser?: string | null;
    os?: string | null;
    request?: string | null;
    response?: string | null;
    isSuccess: boolean;
    errorMessage?: string | null;
    exception?: string | null;
  }
  interface AuditLogResponse extends Base.Response {
    id: number | null;
    entityType: string | null;
    entityId: number | null;
    action: string | null;
    remark: string | null;
  }
}
