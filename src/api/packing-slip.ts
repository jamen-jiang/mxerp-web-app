import Alova from '@/alova';

/**
 * @description 装箱单接口
 */
export default class PackingSlipApi {
  //装箱单视图
  static query = (params: Sales.PackingSlipRequest) => {
    let url = '/PackingSlip/Query';
    return Alova.Get<Base.PagedResultDto<Sales.PackingSlipDto>>(url, { params, showLoading: true });
  };
  //装箱单详情
  static detail = (id: Number) => {
    let url = '/PackingSlip/Detail';
    let params = { id: id };
    return Alova.Get<Sales.PackingSlipDto>(url, { params, showLoading: true });
  };
  //装箱单添加
  static add = (number: string) => {
    let url = '/PackingSlip/Add';
    const params = { number };
    return Alova.Blob(url, undefined, { params, showLoading: true });
  };
  //装箱单添加
  static addFromColNumber = (number: string) => {
    let url = '/PackingSlip/AddFromColNumber';
    const params = { number };
    return Alova.Get(url, { params, showLoading: true });
  };
  //装箱单删除
  static remove = (number: string) => {
    let url = '/PackingSlip/Remove';
    const params = { number };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //装箱单导入
  static import = (file: File) => {
    let url = '/PackingSlip/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //装箱单导入模版导出
  static exportTemplate = () => {
    let url = '/PackingSlip/ExportTemplate';
    return Alova.Download(url, undefined);
  };
  //导出镜袋贴纸
  static exportBill = async (data: Sales.PackingSlipRequest) => {
    let url = '/PackingSlip/ExportBill';
    return Alova.Blob(url, data, { showLoading: true });
  };
  //导出盒子贴纸
  static exportBoxBill = async (data: Sales.PackingSlipRequest) => {
    let url = '/PackingSlip/ExportBoxBill';
    return Alova.Blob(url, data, { showLoading: true });
  };
  //导出包裹内容
  static exportParcelContent = (data: Sales.PackingSlipRequest) => {
    let url = '/PackingSlip/ExportParcelContent';
    return Alova.Download(url, data);
  };
  //批量更新出货时间
  static batchModifyDeliveredOn = (ids: Array<number>, deliveredOn: Date) => {
    let url = '/PackingSlip/BatchModifyDeliveredOn';
    const params = { ids, deliveredOn };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
}
