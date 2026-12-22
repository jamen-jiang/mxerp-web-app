import Ky from '@/ky';

/**
 * @description 公司接口
 */
export default class CompanyApi {
  //获取公司列表基础数据
  static getBasicCompanies = () => {
    let url = '/Company/GetBasicCompanies';
    return Ky.Get<Array<BasicData.CompanyDto>>(url);
  };
  //公司视图
  static query = (params: BasicData.CompanyRequest) => {
    let url = '/Company/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.CompanyDto>>(url, { params, showLoading: true });
  };
  //公司详情
  static detail = (id: Number) => {
    let url = '/Company/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.CompanyDto>(url, { params, showLoading: true });
  };
  //公司添加
  static add = (data: BasicData.CompanyDto) => {
    let url = '/Company/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //公司修改
  static modify = (data: BasicData.CompanyDto) => {
    let url = '/Company/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //公司删除
  static remove = (ids: Array<Number>) => {
    let url = '/Company/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //公司导入模版导出
  static exportTemplate = () => {
    let url = '/Company/ExportTemplate';
    return Ky.Download(url, undefined);
  };
  //公司导入
  static import = (file: File) => {
    let url = '/Company/Import';
    let data = { file };
    return Ky.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
