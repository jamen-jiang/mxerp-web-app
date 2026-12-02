import Alova from '@/alova';

/**
 * @description 仓位接口
 */
export default class PositionApi {
  //获取仓位列表基础数据
  static getBasicPositions = () => {
    let url = '/Position/GetBasicPositions';
    return Alova.Get(url);
  };
  //仓位视图
  static query = (params: BasicData.PositionRequest) => {
    let url = '/Position/Query';
    return Alova.Get<Base.PageResponse<BasicData.PositionResponse>>(url, { params, showLoading: true });
  };
  //仓位详情
  static detail = (id: Number) => {
    let url = '/Position/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.PositionResponse>(url, { params, showLoading: true });
  };
  //仓位添加
  static add = (data: BasicData.PositionResponse) => {
    let url = '/Position/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //仓位修改
  static modify = (data: BasicData.PositionResponse) => {
    let url = '/Position/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //仓位删除
  static remove = (ids: Array<Number>) => {
    let url = '/Position/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  // //仓位导入
  // static import = (file: File) => {
  //   let url = '/Position/Import';
  //   let data = { file };
  //   return Alova.Upload(url, data, { showLoading: true });
  // };
  // //仓位导入模版导出
  // static exportTemplate = () => {
  //   let url = '/Position/ExportTemplate';
  //   return Alova.Download(url, undefined);
  // };
}
