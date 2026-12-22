import Ky from '@/ky';

/**
 * @description Ftp文件接口
 */
export default class FtpFileApi {
  //Ftp文件视图
  static query = (params: File.FtpFileRequest) => {
    let url = '/FtpFile/Query';
    return Ky.Get<Base.PagedResultDto<File.FtpFileDto>>(url, { params, showLoading: true });
  };
  //Ftp文件导入
  static import = (data: File.FtpFileImportRequest) => {
    let url = '/FtpFile/Import';
    return Ky.Upload(url, data, { showLoading: true });
  };
  //Ftp文件删除
  static remove = (ids: Array<number>) => {
    let url = '/FtpFile/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //Ftp文件导出
  static export = (ids: Array<number>) => {
    let url = '/FtpFile/Export';
    const params = { ids };
    return Ky.Download(url, undefined, { params });
  };
}
