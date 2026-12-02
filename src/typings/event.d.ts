declare namespace Event {
  export interface OrderEventResponse extends Base.Response {
    orderType?: string | null;
    orderStatus?: string | null;
    to?: string | null;
    cc?: string | null;
    subject?: string | null;
    template?: string | null;
    remark?: string | null;
    departments?: Array<System.DepartmentResponse>;
    departmentIds?: Array<number> | null;
    orderEventItems?: Array<OrderEventItemResponse>;
  }
  interface OrderEventItemResponse extends Base.Response {
    orderEventId?: number | null;
    to?: string | null;
    cc?: string | null;
    remark?: string | null;
    companies?: Array<BasicData.CompanyResponse> | null;
    companyIds?: Array<number> | null;
  }
  export interface ErrorEventResponse extends Base.Response {
    type?: string | null;
    to?: string | null;
    cc?: string | null;
    subject?: string | null;
    template?: string | null;
    remark?: string | null;

    departmentIds?: Array<number> | null;
    departmentNames?: Array<string> | null;
  }
  export interface NotificationEventResponse extends Base.Response {
    orderType?: string | null;
    orderStatus?: string | null;
    subject?: string | null;
    template?: string | null;
    remark?: string | null;

    departmentIds?: Array<number> | null;
    departmentNames?: Array<string> | null;
  }
}
