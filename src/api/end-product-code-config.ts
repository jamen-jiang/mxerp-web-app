import Alova from '@/alova';

/**
 * @description 成品代码配置接口
 */
export default class EndProductCodeConfigApi {
  //成品代码配置视图
  static query = (params: BasicData.EndProductCodeConfigRequest) => {
    let url = '/EndProductCodeConfig/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.EndProductCodeConfigDto>>(url, {
      params,
      showLoading: true,
    });
  };
  //成品代码配置详情
  static detail = (id: Number) => {
    let url = '/EndProductCodeConfig/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.EndProductCodeConfigDto>(url, { params, showLoading: true });
  };
  //成品代码配置添加
  static add = (data: BasicData.EndProductCodeConfigDto) => {
    let url = '/EndProductCodeConfig/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //成品代码配置修改
  static modify = (data: BasicData.EndProductCodeConfigDto) => {
    let url = '/EndProductCodeConfig/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //成品代码配置删除
  static remove = (ids: Array<Number>) => {
    let url = '/EndProductCodeConfig/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //成品代码配置导入
  static import = (file: File) => {
    let url = '/EndProductCodeConfig/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //成品代码配置导入模版导出
  static exportTemplate = () => {
    let url = '/EndProductCodeConfig/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
