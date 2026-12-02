import Alova from '@/alova';

/**
 * @description 镜种接口
 */
export default class LensApi {
  //获取镜种列表基础数据
  static getBasicLenses() {
    let url = '/Lens/GetBasicLenses';
    return Alova.Get(url);
  }
  //镜种视图
  static query = (params: BasicData.LensRequest) => {
    let url = '/Lens/Query';
    return Alova.Get<Base.PageResponse<BasicData.LensResponse>>(url, { params, showLoading: true });
  };
  //镜种详情
  static detail(id: Number) {
    let url = '/Lens/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.LensResponse>(url, { params, showLoading: true });
  }
  //镜种添加
  static add(data: BasicData.LensResponse) {
    let url = '/Lens/Add';
    return Alova.Post(url, data, { showLoading: true });
  }
  //镜种修改
  static modify(data: BasicData.LensResponse) {
    let url = '/Lens/Modify';
    return Alova.Put(url, data, { showLoading: true });
  }
  //镜种删除
  static remove(ids: Array<Number>) {
    let url = '/Lens/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  }
  //导出
  static export = (data: BasicData.LensRequest) => {
    let url = '/Lens/Export';
    return Alova.Download(url, data);
  };
  //镜种导入
  static import = (file: File) => {
    let url = '/Lens/Import';
    let data = { file };
    return Alova.Upload(url, data, { showLoading: true });
  };
  //导出镜种采购价格列表
  static exportLensPrice = (data: BasicData.LensRequest) => {
    let url = '/Lens/ExportLensPrice';
    return Alova.Download(url, data);
  };
  //镜种采购价格列表导入
  static importLensPrice = (file: File) => {
    let url = '/Lens/ImportLensPrice';
    let data = { file };
    return Alova.Upload(url, data, { showLoading: true });
  };
  //镜种导入模版导出
  static exportTemplate = () => {
    let url = '/Lens/ExportTemplate';
    return Alova.Download(url, undefined);
  };
  //镜种采购价格导入模版导出
  static exportLensPriceTemplate = () => {
    let url = '/Lens/ExportLensPriceTemplate';
    return Alova.Download(url, undefined);
  };
  //批量更新成品产品
  static bulkUpdateEndProduct(ids: Array<Number>) {
    let url = '/Lens/BulkUpdateEndProduct';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  }
}
