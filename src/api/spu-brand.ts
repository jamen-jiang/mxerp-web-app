import Alova from '@/alova';

/**
 * @description 产品品牌接口
 */
export default class SpuBrandApi {
  //获取产品品牌列表基础数据
  static getBasicSpuBrands = () => {
    let url = '/SpuBrand/GetBasicSpuBrands';
    return Alova.Get<Array<BasicData.SpuBrandDto>>(url);
  };
  //产品品牌视图
  static query = (params: BasicData.SpuBrandRequest) => {
    let url = '/SpuBrand/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.SpuBrandDto>>(url, { params, showLoading: true });
  };
  //产品品牌详情
  static detail = (id: Number) => {
    let url = '/SpuBrand/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.SpuBrandDto>(url, { params, showLoading: true });
  };
  //产品品牌添加
  static add = (data: BasicData.SpuBrandDto) => {
    let url = '/SpuBrand/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //产品品牌修改
  static modify = (data: BasicData.SpuBrandDto) => {
    let url = '/SpuBrand/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //产品品牌删除
  static remove = (ids: Array<Number>) => {
    let url = '/SpuBrand/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //产品品牌导入
  static import = (file: File) => {
    let url = '/SpuBrand/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //产品品牌导入模版导出
  static exportTemplate = () => {
    let url = '/SpuBrand/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
