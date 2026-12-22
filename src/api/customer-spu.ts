import Ky from '@/ky';

/**
 * @description 客人镜种接口
 */
export default class CustomerSpuApi {
  //获取客人镜种列表基础数据
  static getBasicCustomerSpus = () => {
    let url = '/CustomerSpu/GetBasicCustomerSpus';
    return Ky.Get(url);
  };
  //客人镜种视图
  static query = (params: BasicData.CustomerSpuRequest) => {
    let url = '/CustomerSpu/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.CustomerSpuDto>>(url, { params, showLoading: true });
  };
  //客人镜种详情
  static detail = (id: Number) => {
    let url = '/CustomerSpu/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.CustomerSpuDto>(url, { params, showLoading: true });
  };
  //客人镜种添加
  static add = (data: BasicData.CustomerSpuDto) => {
    let url = '/CustomerSpu/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //客人镜种修改
  static modify = (data: BasicData.CustomerSpuDto) => {
    let url = '/CustomerSpu/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //客人镜种删除
  static remove = (ids: Array<Number>) => {
    let url = '/CustomerSpu/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //导入
  static import = (productType: string, file: File) => {
    let url = '/CustomerSpu/Import';
    let data = { productType, file };
    return Ky.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //导入模版导出
  static exportTemplate = () => {
    let url = '/CustomerSpu/ExportTemplate';
    return Ky.Download(url, undefined);
  };
}
