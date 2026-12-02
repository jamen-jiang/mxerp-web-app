declare namespace Attachment {
  interface AttachmentUploadRequest {
    file?: File;
    ownerType?: string;
    ownerId?: number;
  }

  interface AttachmentDto extends Base.AuditedEntityDto {
    ownerId?: string | null;
    ownerType?: string | null;
    fileName?: string | null;
    fileSize?: string | null;
    fileExtend?: string | null;
    basePath?: string | null;
    savePath?: string | null;
  }
}
