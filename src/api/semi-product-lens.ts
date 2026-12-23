import Ky from '@/ky';

/**
 * @description 半成品镜种接口
 */
export default class SemiProductLensApi {
  //获取半成品镜种列表基础数据
  static getBasicSemiProductLenses() {
    let url = '/SemiProductLens/GetBasicSemiProductLenses';
    return Ky.get<Array<BasicData.SemiProductLensDto>>(url);
  }
  //半成品镜种视图
  static query = (params: BasicData.SemiProductLensRequest) => {
    let url = '/SemiProductLens/Query';
    return Ky.get<Base.PagedResultDto<BasicData.SemiProductLensDto>>(url, { params, showLoading: true });
  };
  //半成品镜种详情
  static detail(id: Number) {
    let url = '/SemiProductLens/Detail';
    let params = { id: id };
    return Ky.get<BasicData.SemiProductLensDto>(url, { params, showLoading: true });
  }
  //半成品镜种添加
  static add(data: BasicData.SemiProductLensDto) {
    let url = '/SemiProductLens/Add';
    return Ky.post(url, data, { showLoading: true });
  }
  //半成品镜种修改
  static modify(data: BasicData.SemiProductLensDto) {
    let url = '/SemiProductLens/Modify';
    return Ky.put(url, data, { showLoading: true });
  }
  //半成品镜种项添加或修改
  static addOrModifyItem = (data: BasicData.SemiProductLensItemDto) => {
    let url = '/SemiProductLens/AddOrModifyItem';
    return Ky.put(url, data, { showLoading: true });
  };
  //半成品镜种删除
  static remove(ids: Array<Number>) {
    let url = '/SemiProductLens/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  }
  //半成品镜种项删除
  static removeItem = (semiProductLensId: number, ids: Array<Number>) => {
    let url = '/SemiProductLens/RemoveItem';
    const data = { semiProductLensId, ids };
    return Ky.delete(url, data, { showLoading: true });
  };
  //导出
  static export = (data: BasicData.SemiProductLensRequest) => {
    let url = '/SemiProductLens/Export';
    return Ky.download(url, data);
  };
  //半产品镜种导入
  static import = (file: File) => {
    let url = '/SemiProductLens/Import';
    let data = { file };
    return Ky.upload(url, data, { showLoading: true });
  };
  //半产品镜种导入模版导出
  static exportTemplate = () => {
    let url = '/SemiProductLens/ExportTemplate';
    return Ky.download(url, undefined);
  };
  //批量更新半成品产品
  static bulkUpdateSemiProduct(ids: Array<Number>) {
    let url = '/SemiProductLens/BulkUpdateSemiProduct';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  }
}
