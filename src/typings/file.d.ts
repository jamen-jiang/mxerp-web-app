declare namespace File {
  interface FtpFileRequest extends Base.PagedResultRequestDto {
    path?: string | null;
    fileName: string | null;
  }
  interface FtpFileImportRequest {
    path?: string;
    files?: Array<File>;
  }
  interface FtpFileDto extends Base.AuditedEntityDto {
    fileName?: string | null;
    fileExtend?: string | null;
    fileSize?: number | null;
    savePath?: string | null;
  }
}
