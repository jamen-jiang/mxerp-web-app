import Ky from '@/ky';

/**
 * @description 镜种接口
 */
export default class LensApi {
  //获取镜种列表基础数据
  static getBasicLenses() {
    let url = '/Lens/GetBasicLenses';
    return Ky.Get(url);
  }
  //镜种视图
  static query = (params: BasicData.LensRequest) => {
    let url = '/Lens/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.LensDto>>(url, { params, showLoading: true });
  };
  //镜种详情
  static detail(id: Number) {
    let url = '/Lens/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.LensDto>(url, { params, showLoading: true });
  }
  //镜种添加
  static add(data: BasicData.LensDto) {
    let url = '/Lens/Add';
    return Ky.Post(url, data, { showLoading: true });
  }
  //镜种修改
  static modify(data: BasicData.LensDto) {
    let url = '/Lens/Modify';
    return Ky.Put(url, data, { showLoading: true });
  }
  //镜种删除
  static remove(ids: Array<Number>) {
    let url = '/Lens/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  }
  //导出
  static export = (data: BasicData.LensRequest) => {
    let url = '/Lens/Export';
    return Ky.Download(url, data);
  };
  //镜种导入
  static import = (file: File) => {
    let url = '/Lens/Import';
    let data = { file };
    return Ky.Upload(url, data, { showLoading: true });
  };
  //导出镜种采购价格列表
  static exportLensPrice = (data: BasicData.LensRequest) => {
    let url = '/Lens/ExportLensPrice';
    return Ky.Download(url, data);
  };
  //镜种采购价格列表导入
  static importLensPrice = (file: File) => {
    let url = '/Lens/ImportLensPrice';
    let data = { file };
    return Ky.Upload(url, data, { showLoading: true });
  };
  //镜种导入模版导出
  static exportTemplate = () => {
    let url = '/Lens/ExportTemplate';
    return Ky.Download(url, undefined);
  };
  //镜种采购价格导入模版导出
  static exportLensPriceTemplate = () => {
    let url = '/Lens/ExportLensPriceTemplate';
    return Ky.Download(url, undefined);
  };
  //批量更新成品产品
  static bulkUpdateEndProduct(ids: Array<Number>) {
    let url = '/Lens/BulkUpdateEndProduct';
    const params = { ids };
    return Ky.Put(url, undefined, { params, showLoading: true });
  }
}
