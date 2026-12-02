import Alova from '@/alova';

/**
 * @description 半成品镜种接口
 */
export default class SemiProductLensApi {
  //获取半成品镜种列表基础数据
  static getBasicSemiProductLenses() {
    let url = '/SemiProductLens/GetBasicSemiProductLenses';
    return Alova.Get<Array<BasicData.SemiProductLensResponse>>(url);
  }
  //半成品镜种视图
  static query = (params: BasicData.SemiProductLensRequest) => {
    let url = '/SemiProductLens/Query';
    return Alova.Get<Base.PageResponse<BasicData.SemiProductLensResponse>>(url, { params, showLoading: true });
  };
  //半成品镜种详情
  static detail(id: Number) {
    let url = '/SemiProductLens/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.SemiProductLensResponse>(url, { params, showLoading: true });
  }
  //半成品镜种添加
  static add(data: BasicData.SemiProductLensResponse) {
    let url = '/SemiProductLens/Add';
    return Alova.Post(url, data, { showLoading: true });
  }
  //半成品镜种修改
  static modify(data: BasicData.SemiProductLensResponse) {
    let url = '/SemiProductLens/Modify';
    return Alova.Put(url, data, { showLoading: true });
  }
  //半成品镜种项添加或修改
  static addOrModifyItem = (data: BasicData.SemiProductLensItemResponse) => {
    let url = '/SemiProductLens/AddOrModifyItem';
    return Alova.Put(url, data, { showLoading: true });
  };
  //半成品镜种删除
  static remove(ids: Array<Number>) {
    let url = '/SemiProductLens/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  }
  //半成品镜种项删除
  static removeItem = (semiProductLensId: number, ids: Array<Number>) => {
    let url = '/SemiProductLens/RemoveItem';
    const data = { semiProductLensId, ids };
    return Alova.Delete(url, data, { showLoading: true });
  };
  //导出
  static export = (data: BasicData.SemiProductLensRequest) => {
    let url = '/SemiProductLens/Export';
    return Alova.Download(url, data);
  };
  //半产品镜种导入
  static import = (file: File) => {
    let url = '/SemiProductLens/Import';
    let data = { file };
    return Alova.Upload(url, data, { showLoading: true });
  };
  //半产品镜种导入模版导出
  static exportTemplate = () => {
    let url = '/SemiProductLens/ExportTemplate';
    return Alova.Download(url, undefined);
  };
  //批量更新半成品产品
  static bulkUpdateSemiProduct(ids: Array<Number>) {
    let url = '/SemiProductLens/BulkUpdateSemiProduct';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  }
}
