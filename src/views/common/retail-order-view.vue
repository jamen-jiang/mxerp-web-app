<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import RetailOrderApi from '@/api/retail-order';
import RetailOrderWorkStepApi from '@/api/retail-order-work-step';
import SalesSpuApi from '@/api/sales-spu';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import { ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import dayjs from 'dayjs';
defineOptions({ name: 'RetailOrderView' });
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const emits = defineEmits(['choose']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    salesSpus: [] as Base.ComboBoxItem[],
    retailOrderStatusDict: enumStore.getItems('RetailOrderStatusEnum'),
    suppliers: [] as BasicData.SupplierDto[],
    warehouses: [] as BasicData.WarehouseDto[],
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    retailOrderWorkSteps: [] as Array<BasicData.RetailOrderWorkStepDto>,
    orderTrackingScanReasonDict: dictionaryStore.getItems('OrderTrackingScanReason'),
  };
  return data;
};
const state = reactive(initData());
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  isLoad: false,
});
const spuRProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueKeys: [], code: null },
  isLoad: true,
});
const spuLProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueKeys: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.RetailOrderDto, Sales.RetailOrderRequest>({
  api: RetailOrderApi.query,
  rowKey: row => row.id ?? 0,
  immediate: false,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      fixed: 'left',
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'isPrinted',
      title: '是否打印',
      width: 80,
      align: 'center',
      fixed: 'left',
      render: row => {
        return <QSwitch value={row.isPrinted} disabled />;
      },
    },
    {
      key: 'number',
      title: '散镜订单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.number,
    },
    {
      key: 'outArea',
      title: '传出区',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'sequenceNumber',
      title: '流水号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'hknumber',
      title: '流水号HK',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerPONumber',
      title: '客户PO号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'documentaryBarCode',
      title: '跟单条码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'outDepartmentName',
      title: 'Out',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentRetailOrderTracking?.outDepartmentName,
    },
    {
      key: 'inDepartmentName',
      title: 'In',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentRetailOrderTracking?.inDepartmentName,
    },
    {
      key: 'workStepName',
      title: '工序',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentRetailOrderTracking?.workStepName,
    },
    {
      key: 'reason',
      title: '扫描原因',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentRetailOrderTracking?.reason,
    },
    {
      key: 'workStepCreationTime',
      title: '操作时间',
      width: 160,
      align: 'center',
      render: row => (!row.currentRetailOrderTracking?.creationTime ? '' : dayjs(row.currentRetailOrderTracking?.creationTime).format('YYYY-MM-DD HH:mm:ss:SSS')),
    },
    {
      key: 'outGood',
      title: '擬出貨',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'outGoodTime',
      title: '擬出時段',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'material',
      title: '玻璃胶片',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeCode,
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeName,
    },
    {
      key: 'customerGroupCode',
      title: '客户组代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerGroupCode,
    },
    {
      key: 'customerGroupName',
      title: '客户组名称',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerGroupName,
    },
    {
      key: 'salesSpuCodeR',
      title: '销售产品代码(R)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeR,
    },
    {
      key: 'salesSpuNameR',
      title: '销售产品名称(R)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuNameR,
    },
    {
      key: 'salesSpuPacketInfoR',
      title: '包装信息(R)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuPacketInfoR,
    },
    {
      key: 'customerSpuCodeR',
      title: '客人产品代码(R)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuCodeR,
    },
    {
      key: 'customerSpuBagNumberR',
      title: '客人产品镜袋编号(R)',
      width: 130,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuBagNumberR,
    },
    {
      key: 'brandCodeR',
      title: '品牌代码(R)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandCodeR,
    },
    {
      key: 'brandNameR',
      title: '品牌名称(R)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandNameR,
    },
    {
      key: 'spuCodeR',
      title: '产品代码(R)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeR,
    },
    {
      key: 'spuNameR',
      title: '产品名称(R)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuNameR,
    },
    {
      key: 'supplierCodeR',
      title: '供应商代码(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCodeR,
    },
    {
      key: 'warehouseCodeR',
      title: '仓库代码(R)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCodeR,
    },
    {
      key: 'warehouseNameR',
      title: '仓库名称(R)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseNameR,
    },
    // {
    //   key: 'degreesTypeR',
    //   title: '度数类型(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'sphr',
      title: 'SPH(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylr',
      title: 'CYL(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'addr',
      title: 'Add(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'diameterR',
      title: '直径(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    // {
    //   key: 'axisr',
    //   title: '轴位(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'pdr',
    //   title: '瞳距(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'phr',
    //   title: '镜高(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'baseR',
    //   title: '面弯(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'centerThicknessR',
    //   title: '中心厚度(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'knifeSideR',
    //   title: '刀边(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     return <QSwitch value={row.knifeSideR} disabled />;
    //   },
    // },
    // {
    //   key: 'decenterR',
    //   title: '移心(R)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'prismR',
    //   title: '棱镜(R)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'qtyR',
      title: '数量(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'leaveStockQtyR',
      title: '已出货数量(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuCodeL',
      title: '销售产品代码(L)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeL,
    },
    {
      key: 'salesSpuNameL',
      title: '销售产品名称(L)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuNameL,
    },
    {
      key: 'salesSpuPacketInfoL',
      title: '包装信息(L)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuPacketInfoL,
    },
    {
      key: 'customerSpuCodeL',
      title: '客人产品代码(L)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuCodeL,
    },
    {
      key: 'customerSpuBagNumberL',
      title: '客人产品镜袋编号(L)',
      width: 130,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuBagNumberL,
    },
    {
      key: 'brandCodeL',
      title: '品牌代码(L)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandCodeL,
    },
    {
      key: 'brandNameL',
      title: '品牌名称(L)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandNameL,
    },
    {
      key: 'spuCodeL',
      title: '产品代码(L)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeL,
    },
    {
      key: 'spuNameL',
      title: '产品名称(L)',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuNameL,
    },
    {
      key: 'supplierCodeL',
      title: '供应商代码(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCodeL,
    },
    {
      key: 'warehouseCodeL',
      title: '仓库代码(L)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCodeL,
    },
    {
      key: 'warehouseNameL',
      title: '仓库名称(L)',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseNameL,
    },
    // {
    //   key: 'degreesTypeL',
    //   title: '度数类型(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'sphl',
      title: 'SPH(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cyll',
      title: 'CYL(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'addl',
      title: 'Add(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'diameterL',
      title: '直径(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    // {
    //   key: 'axisl',
    //   title: '轴位(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'pdl',
    //   title: '瞳距(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'phl',
    //   title: '镜高(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'baseL',
    //   title: '面弯(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'centerThicknessL',
    //   title: '中心厚度(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'knifeSideL',
    //   title: '刀边(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     return <QSwitch value={row.knifeSideL} disabled />;
    //   },
    // },
    // {
    //   key: 'decenterL',
    //   title: '移心(L)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'prismL',
    //   title: '棱镜(L)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'qtyL',
      title: '数量(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'leaveStockQtyL',
      title: '已出货数量(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    // {
    //   key: 'coating',
    //   title: '焗色',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'tintingColor',
    //   title: '茶色',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'mirror',
    //   title: '水银',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'tintingCode',
    //   title: '染色',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'tintingName',
    //   title: '染色名称',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'uv',
    //   title: 'UV',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     return <QSwitch value={row.uv} disabled />;
    //   },
    // },
    // {
    //   key: 'polish',
    //   title: '抛光',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     return <QSwitch value={row.polish} disabled />;
    //   },
    // },
    // {
    //   key: 'auro',
    //   title: '彩边',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'hard',
    //   title: '加硬',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     return <QSwitch value={row.hard} disabled />;
    //   },
    // },
    // {
    //   key: 'edge',
    //   title: '车边',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'super',
    //   title: '开坑',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'special',
    //   title: '批花',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'zuanKong',
    //   title: '钻孔',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'frame',
    //   title: '镜架',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`RetailOrderStatusEnum.${row.status}`);
      },
    },
    {
      key: 'finishedTime',
      title: '完成时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.finishedTime),
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center',
    },
    {
      key: 'creationTime',
      title: () => $t('Common.CreationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
  ],
  form: {
    uniqueKeys: [],
    notInIds: [],
    number: null,
    outArea: null,
    customerOrderNumber: null,
    customerPONumber: null,
    documentaryBarCode: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    finishedTimeStart: null,
    finishedTimeEnd: null,
    status: '',
    storeId: null,
    customerGroupId: null,
    salesSpuCodeR: null,
    customerSpuCodeR: null,
    customerSpuBagNumberR: null,
    spuIdR: null,
    supplierIdR: null,
    warehouseIdR: null,
    salesSpuCodeL: null,
    customerSpuCodeL: null,
    customerSpuBagNumberL: null,
    spuIdL: null,
    supplierIdL: null,
    warehouseIdL: null,
    noInputWorkStepId: null,
    inputWorkStepId: null,
    isPrinted: null,
    isBilling: null,
    reason: null,
    group: null,
    storeCityCode: null,
    coating: null,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '订单号',
    },
    {
      type: 'Text',
      field: 'outArea',
      label: '传出区',
    },
    {
      type: 'Text',
      field: 'customerOrderNumber',
      label: '客户单号',
    },
    {
      type: 'Text',
      field: 'customerPONumber',
      label: '客户PO号',
    },
    {
      type: 'Text',
      field: 'documentaryBarCode',
      label: '跟单条码',
    },
    {
      type: 'Select',
      field: 'storeId',
      label: '门店',
      componentProps() {
        return {
          options: storeProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: storeProps.scroll,
          onSearch: storeProps.search,
          renderLabel: (option: BasicData.StoreDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'customerGroupId',
      label: '客户组',
      componentProps() {
        return {
          options: state.customerGroups,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.CustomerGroupDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'salesSpuCodeR',
      label: '销售产品(R)',
      componentProps() {
        return {
          options: state.salesSpus,
          // labelField: 'code',
          // valueField: 'code',
        };
        // return {
        //   options: salesLensRProps.options.value,
        //   valueField: 'code',
        //   onScroll: salesLensRProps.scroll,
        //   onSearch: salesLensRProps.search,
        //   renderLabel: (option: BasicData.SalesLensResponse) => `${option.code}(${option.customerCode})`,
        // };
      },
    },
    {
      type: 'Text',
      field: 'customerSpuCodeR',
      label: '客人产品代码(R)',
    },
    {
      type: 'Text',
      field: 'customerSpuBagNumberR',
      label: '客人产品镜袋编号(R)',
    },
    {
      type: 'Select',
      field: 'spuIdR',
      label: '产品(R)',
      componentProps() {
        return {
          options: spuRProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: spuRProps.scroll,
          onSearch: spuRProps.search,
          renderLabel: (option: BasicData.SpuDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'supplierIdR',
      label: '供应商(R)',
      componentProps() {
        return {
          options: state.suppliers,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.SupplierDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'warehouseIdR',
      label: '仓库(R)',
      componentProps() {
        return {
          options: state.warehouses,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.WarehouseDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'salesSpuCodeL',
      label: '销售产品(L)',
      componentProps() {
        return {
          options: state.salesSpus,
          // labelField: 'code',
          // valueField: 'code',
        };
        // return {
        //   options: salesLensLProps.options.value,
        //   valueField: 'code',
        //   onScroll: salesLensLProps.scroll,
        //   onSearch: salesLensLProps.search,
        //   renderLabel: (option: BasicData.SalesLensResponse) => `${option.code}(${option.customerCode})`,
        // };
      },
    },
    {
      type: 'Text',
      field: 'customerSpuCodeL',
      label: '客人产品代码(L)',
    },
    {
      type: 'Text',
      field: 'customerSpuBagNumberL',
      label: '客人产品镜袋编号(L)',
    },
    {
      type: 'Select',
      field: 'spuIdL',
      label: '产品(L)',
      componentProps() {
        return {
          options: spuLProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: spuLProps.scroll,
          onSearch: spuLProps.search,
          renderLabel: (option: BasicData.SpuDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'supplierIdL',
      label: '供应商(L)',
      componentProps() {
        return {
          options: state.suppliers,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.SupplierDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'warehouseIdL',
      label: '仓库(L)',
      componentProps() {
        return {
          options: state.warehouses,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.WarehouseDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'noInputWorkStepId',
      label: '未录入工序',
      componentProps() {
        return {
          options: state.retailOrderWorkSteps,
          valueField: 'id',
          labelField: 'name',
          renderLabel: (option: BasicData.RetailOrderWorkStepDto) => `${option.sequence}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'inputWorkStepId',
      label: '已录入工序',
      componentProps() {
        return {
          options: state.retailOrderWorkSteps,
          valueField: 'id',
          labelField: 'name',
          renderLabel: (option: BasicData.RetailOrderWorkStepDto) => `${option.sequence}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'reason',
      label: '原因',
      componentProps() {
        return {
          options: state.orderTrackingScanReasonDict,
        };
      },
    },
    {
      type: 'Radio',
      field: 'isPrinted',
      label: '是否打印捡料单',
    },
    {
      type: 'Radio',
      field: 'isBilling',
      label: '是否已开单',
    },
    {
      type: 'Select',
      field: 'creator',
      label: '创建人',
    },
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '创建时间',
    },
    {
      type: 'DatePicker',
      field: ['finishedTimeStart', 'finishedTimeEnd'],
      label: '完成时间',
    },
  ],
});
// 打开弹窗
const openDialog = async (notInIds?: Array<number>) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '选择散镜订单';
  form.value.notInIds = notInIds ?? [];
  storeProps.start();
  await init();
  await refresh();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await RetailOrderWorkStepApi.getBasicRetailOrderWorkSteps().then(res => {
    state.retailOrderWorkSteps = res.data;
  });
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(ProductTypeEnum.EndProduct).then(res => {
    state.salesSpus = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const save = () => {
  if (form.value.uniqueKeys.length <= 0) {
    window.$message?.error('请选择散镜订单!');
    return;
  }
  const rows = data.value?.filter(x => form.value.uniqueKeys.indexOf(x.id ?? 0) != -1);
  emits('choose', rows);
  closeDialog();
};

// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false" is-default-fullscreen>
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">选择</q-button>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" height="100%"></q-table>
  </q-modal>
</template>

<style scoped lang="scss"></style>
