declare namespace MessageCenter {
  interface EmailRequest extends Base.PagedResultRequestDto {
    to: string | null;
    cc: string | null;
    subject: string | null;
    from: string | null;
    name: string | null;
    sendedTimeStart: Date | null;
    sendedTimeEnd: Date | null;
    isSuccess: boolean | null;
  }
  interface EmailDto extends Base.AuditedEntityDto {
    to?: string | null;
    cc?: string | null;
    subject?: string | null;
    content?: string | null;
    from?: string | null;
    name?: string | null;
    isSuccess?: boolean;
    errorMessage?: string | null;
    exception?: string | null;
    sendedTime?: Date | null;

    emailAttachments?: Array<EmailAttachmentDto> | null;
  }
  interface EmailAttachmentDto {
    id?: number | null;
    emailId?: number | null;
    fileName?: string | null;
  }
  interface OrderNotificationRequest extends Base.PagedResultRequestDto {
    orderType: string | null;
    orderNumber: string | null;
    subject: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    isRead: boolean | null;
  }
  interface NotificationDto extends Base.AuditedEntityDto {
    type?: string | null;
    orderType?: string | null;
    orderNumber?: string | null;
    userId?: number | null;
    subject?: string | null;
    content?: string | null;
    isRead?: boolean;
  }
  interface TopFewNotificationDto {
    orderNotification?: Base.PagedResultDto<NotificationDto>;
    totalCount?: number | null;
  }
}
