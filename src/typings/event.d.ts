declare namespace Event {
  export interface OrderEventDto extends Base.AuditedEntityDto {
    orderType?: string | null;
    orderStatus?: string | null;
    to?: string | null;
    cc?: string | null;
    subject?: string | null;
    template?: string | null;
    remark?: string | null;
    departments?: Array<System.DepartmentDto>;
    departmentIds?: Array<number> | null;
    orderEventItems?: Array<OrderEventItemDto>;
  }
  interface OrderEventItemDto extends Base.EntityDto {
    orderEventId?: number | null;
    to?: string | null;
    cc?: string | null;
    remark?: string | null;
    companies?: Array<BasicData.CompanyDto> | null;
    customerGroupIds?: Array<number> | null;
    creationTime?: Date | null;
    lastModificationTime?: Date | null;
  }
  export interface ErrorEventDto extends Base.AuditedEntityDto {
    type?: string | null;
    to?: string | null;
    cc?: string | null;
    subject?: string | null;
    template?: string | null;
    remark?: string | null;

    departmentIds?: Array<number> | null;
    departmentNames?: Array<string> | null;
  }
  export interface NotificationEventDto extends Base.AuditedEntityDto {
    orderType?: string | null;
    orderStatus?: string | null;
    subject?: string | null;
    template?: string | null;
    remark?: string | null;

    departmentIds?: Array<number> | null;
    departmentNames?: Array<string> | null;
  }
}
