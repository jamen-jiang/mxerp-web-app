import Alova from '@/alova';
/**
 * @description 公共接口
 */
export default class BasicApi {
  //获取SkuInfos
  static getSkuInfos = async (data: Basic.GetSkuInfosRequest) => {
    let url = '/Basic/GetSkuInfos';
    return await Alova.Upload<Array<Base.SkuInfoResponse>>(url, data);
  };
  //导出范围Excel
  static exportRangeExcel = async (data: Basic.ExportRangeExcelRequest) => {
    let url = '/Basic/ExportRangeExcel';
    return Alova.Download(url, data);
  };
  //导出范围模版
  static exportRangeTemplate = (productType: string, salesSpuId?: number | null, spuId?: number | null) => {
    let url = '/Basic/ExportRangeTemplate';
    let data = { productType, salesSpuId, spuId };
    return Alova.Download(url, data);
  };
  static getSkus = (salesSpuId?: number | null, spuId?: number | null) => {
    let url = '/Basic/GetSkus';
    let params = { salesSpuId, spuId };
    return Alova.Get<Array<Base.BasicSkuResponse>>(url, { params });
  };
}
