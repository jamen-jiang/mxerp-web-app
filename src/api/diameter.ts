import Alova from '@/alova';

/**
 * @description 直径接口
 */
export default class DiameterApi {
  //获取直径列表基础数据
  static getBasicDiameters = () => {
    let url = '/Diameter/GetBasicDiameters';
    return Alova.Get<Array<BasicData.DiameterDto>>(url);
  };
  //直径视图
  static query = (params: BasicData.DiameterRequest) => {
    let url = '/Diameter/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.DiameterDto>>(url, { params, showLoading: true });
  };
  //直径详情
  static detail = (id: Number) => {
    let url = '/Diameter/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.DiameterDto>(url, { params, showLoading: true });
  };
  //直径添加
  static add = (data: BasicData.DiameterDto) => {
    let url = '/Diameter/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //直径修改
  static modify = (data: BasicData.DiameterDto) => {
    let url = '/Diameter/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //设置默认直径
  static setDefault = (id: Number) => {
    let url = '/Diameter/SetDefault';
    const params = { id };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //直径删除
  static remove = (ids: Array<Number>) => {
    let url = '/Diameter/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //直径导入
  static import = (file: File) => {
    let url = '/Diameter/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //直径导入模版导出
  static exportTemplate = () => {
    let url = '/Diameter/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
