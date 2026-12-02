declare namespace MessageCenter {
  interface EmailRequest extends Base.PageRequest {
    to: string | null;
    cc: string | null;
    subject: string | null;
    from: string | null;
    name: string | null;
    sendedOnStart: Date | null;
    sendedOnEnd: Date | null;
    isSuccess: boolean | null;
  }
  interface EmailResponse extends Base.Response {
    to?: string | null;
    cc?: string | null;
    subject?: string | null;
    content?: string | null;
    from?: string | null;
    name?: string | null;
    isSuccess?: boolean;
    errorMessage?: string | null;
    exception?: string | null;
    sendedOn?: Date | null;

    emailAttachments?: Array<EmailAttachmentResponse> | null;
  }
  interface EmailAttachmentResponse {
    id?: number | null;
    emailId?: number | null;
    fileName?: string | null;
  }
  interface OrderNotificationRequest extends Base.PageRequest {
    orderType: string | null;
    orderNumber: string | null;
    subject: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    isRead: boolean | null;
  }
  interface NotificationResponse extends Base.Response {
    type?: string | null;
    orderType?: string | null;
    orderNumber?: string | null;
    userId?: number | null;
    subject?: string | null;
    content?: string | null;
    isRead?: boolean;
  }
  interface TopFewNotificationResponse {
    orderNotification?: Base.PageResponse<NotificationResponse>;
    totalCount?: number | null;
  }
}
