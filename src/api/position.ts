import Ky from '@/ky';

/**
 * @description 仓位接口
 */
export default class PositionApi {
  //获取仓位列表基础数据
  static getBasicPositions = () => {
    let url = '/Position/GetBasicPositions';
    return Ky.get(url);
  };
  //仓位视图
  static query = (params: BasicData.PositionRequest) => {
    let url = '/Position/Query';
    return Ky.get<Base.PagedResultDto<BasicData.PositionDto>>(url, { params, showLoading: true });
  };
  //仓位详情
  static detail = (id: Number) => {
    let url = '/Position/Detail';
    let params = { id: id };
    return Ky.get<BasicData.PositionDto>(url, { params, showLoading: true });
  };
  //仓位添加
  static add = (data: BasicData.PositionDto) => {
    let url = '/Position/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //仓位修改
  static modify = (data: BasicData.PositionDto) => {
    let url = '/Position/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //仓位删除
  static remove = (ids: Array<Number>) => {
    let url = '/Position/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  // //仓位导入
  // static import = (file: File) => {
  //   let url = '/Position/Import';
  //   let data = { file };
  //   return Ky.upload(url, data, { showLoading: true });
  // };
  // //仓位导入模版导出
  // static exportTemplate = () => {
  //   let url = '/Position/ExportTemplate';
  //   return Ky.download(url, undefined);
  // };
}
