import Alova from '@/alova';

/**
 * @description 门店接口
 */
export default class StoreApi {
  //获取门店列表基础数据
  static getBasicStores = (params: BasicData.GetBasicStoresRequest) => {
    let url = '/Store/GetBasicStores';
    return Alova.Get<Array<BasicData.StoreDto>>(url, { params });
  };
  //门店视图
  static query = (params: BasicData.StoreRequest) => {
    let url = '/Store/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.StoreDto>>(url, { params, showLoading: true });
  };
  //门店详情
  static detail = (id: Number) => {
    let url = '/Store/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.StoreDto>(url, { params, showLoading: true });
  };
  //门店保存
  static add = (data: BasicData.StoreDto) => {
    let url = '/Store/Add';
    return Alova.Put(url, data, { showLoading: true });
  };
  //门店保存
  static modify = (data: BasicData.StoreDto) => {
    let url = '/Store/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //门店删除
  static remove = (ids: Array<Number>) => {
    let url = '/Store/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //门店导入模版导出
  static exportTemplate = () => {
    let url = '/Store/ExportTemplate';
    return Alova.Download(url, undefined);
  };
  //门店导入
  static import = (file: File) => {
    let url = '/Store/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
