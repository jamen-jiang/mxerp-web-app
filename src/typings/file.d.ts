declare namespace File {
  interface FtpFileRequest extends Base.PageRequest {
    path?: string | null;
    fileName: string | null;
  }
  interface FtpFileImportRequest {
    path?: string;
    files?: Array<File>;
  }
  interface FtpFileResponse extends Base.Response {
    fileName?: string | null;
    fileExtend?: string | null;
    fileSize?: number | null;
    savePath?: string | null;
  }
}
