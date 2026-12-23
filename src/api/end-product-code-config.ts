import Ky from '@/ky';

/**
 * @description 成品代码配置接口
 */
export default class EndProductCodeConfigApi {
  //成品代码配置视图
  static query = (params: BasicData.EndProductCodeConfigRequest) => {
    let url = '/EndProductCodeConfig/Query';
    return Ky.get<Base.PagedResultDto<BasicData.EndProductCodeConfigDto>>(url, {
      params,
      showLoading: true,
    });
  };
  //成品代码配置详情
  static detail = (id: Number) => {
    let url = '/EndProductCodeConfig/Detail';
    let params = { id: id };
    return Ky.get<BasicData.EndProductCodeConfigDto>(url, { params, showLoading: true });
  };
  //成品代码配置添加
  static add = (data: BasicData.EndProductCodeConfigDto) => {
    let url = '/EndProductCodeConfig/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //成品代码配置修改
  static modify = (data: BasicData.EndProductCodeConfigDto) => {
    let url = '/EndProductCodeConfig/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //成品代码配置删除
  static remove = (ids: Array<Number>) => {
    let url = '/EndProductCodeConfig/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //成品代码配置导入
  static import = (file: File) => {
    let url = '/EndProductCodeConfig/Import';
    let data = { file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //成品代码配置导入模版导出
  static exportTemplate = () => {
    let url = '/EndProductCodeConfig/ExportTemplate';
    return Ky.download(url, undefined);
  };
}
