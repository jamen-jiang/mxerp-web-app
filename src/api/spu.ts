import Alova from '@/alova';

/**
 * @description 产品接口
 */
export default class SpuApi {
  //获取产品列表基础数据
  static getBasicSpus = (params: BasicData.GetBasicSpusRequest) => {
    let url = '/Spu/GetBasicSpus';
    return Alova.Get(url, { params });
  };
  //产品视图
  static query = (params: BasicData.SpuRequest) => {
    let url = '/Spu/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.SpuDto>>(url, { params, showLoading: true });
  };
  //产品详情
  static detail = (id: Number) => {
    let url = '/Spu/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.SpuDto>(url, { params, showLoading: true });
  };
  //产品添加
  static add = (data: BasicData.SpuDto) => {
    let url = '/Spu/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //产品修改
  static modify = (data: BasicData.SpuDto) => {
    let url = '/Spu/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //恢复产品订购
  static enable = (ids: Array<Number>) => {
    let url = '/Spu/Enable';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //产品停订
  static disable = (ids: Array<Number>) => {
    let url = '/Spu/Disable';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //产品删除
  static remove = (ids: Array<Number>) => {
    let url = '/Spu/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };

  //产品导入模版导出
  static exportTemplate = (productType: string) => {
    let url = '/Spu/ExportTemplate';
    const params = { productType };
    return Alova.Download(url, undefined, { params });
  };
  //产品导入
  static import = (productType: string, file: File) => {
    let url = '/Spu/Import';
    let data = { productType, file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
