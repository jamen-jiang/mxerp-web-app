import Ky from '@/ky';

/**
 * @description 品牌接口
 */
export default class BrandApi {
  //获取品牌列表基础数据
  static getBasicBrands = () => {
    let url = '/Brand/GetBasicBrands';
    return Ky.get<Array<BasicData.BrandDto>>(url);
  };
  //品牌视图
  static query = (params: BasicData.BrandRequest) => {
    let url = '/Brand/Query';
    return Ky.get<Base.PagedResultDto<BasicData.BrandDto>>(url, { params, showLoading: true });
  };
  //品牌详情
  static detail = (id: Number) => {
    let url = '/Brand/Detail';
    let params = { id: id };
    return Ky.get<BasicData.BrandDto>(url, { params, showLoading: true });
  };
  //品牌添加
  static add = (data: BasicData.BrandDto) => {
    let url = '/Brand/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //品牌修改
  static modify = (data: BasicData.BrandDto) => {
    let url = '/Brand/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //品牌删除
  static remove = (ids: Array<Number>) => {
    let url = '/Brand/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //品牌导入
  static import = (file: File) => {
    let url = '/Brand/Import';
    let data = { file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //品牌导入模版导出
  static exportTemplate = () => {
    let url = '/Brand/ExportTemplate';
    return Ky.download(url, undefined);
  };
}
