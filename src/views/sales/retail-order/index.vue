<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group.js';
import ProcessApi from '@/api/process.js';
import RetailOrderApi from '@/api/retail-order';
import RetailOrderWorkStepApi from '@/api/retail-order-work-step';
import SalesSpuApi from '@/api/sales-spu';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import { Columns } from '@/components/table/types/index.js';
import { license } from '@/constants/license';
import { ActionEnum, ProcessTypeEnum, ProductTypeEnum, RetailOrderStatusEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { print } from '@/utils/print';
import { exportXlsx } from '@/utils/xlsx';
import dayjs from 'dayjs';
import { DataTableCreateSummary } from 'naive-ui';
import { useRoute } from 'vue-router';
import AddRetailOrderTrackingForm from './components/add-retail-order-tracking-form.vue';
import BagPrintForm from './components/bag-print-form.vue';
import BarCodePrintForm from './components/bar-code-print-form.vue';
import ImportForm from './components/import-form.vue';
import RxBagPrintForm from './components/rx-bag-print-form.vue';
import ScanExportForm from './components/scan-export-form.vue';
import WarrantyCardPrintForm from './components/warranty-card-print-form.vue';
defineOptions({ name: 'RetailOrder' });
const route = useRoute();
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    salesSpus: [] as Base.ComboBoxItem[],
    retailOrderStatusDict: enumStore.getItems('RetailOrderStatusEnum'),
    suppliers: [] as BasicData.SupplierDto[],
    warehouses: [] as BasicData.WarehouseDto[],
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    retailOrderWorkSteps: [] as Array<BasicData.RetailOrderWorkStepDto>,
    orderTrackingScanReasonDict: dictionaryStore.getItems('OrderTrackingScanReason'),
    processes: [] as Array<BasicData.ProcessDto>,
  };
  return data;
};
const state = reactive(initData());
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  isLoad: true,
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
// const salesLensRProps = useSelect<BasicData.SalesLensResponse, BasicData.GetBasicSalesLensesRequest>({
//   api: SalesLensApi.getBasicSalesLenses,
//   searchValue: 'code',
//   form: { uniqueKeys: [], productType: ProductTypeEnum.EndProduct, customerId: null, code: null },
//   isLoad: true,
// });
// const salesLensLProps = useSelect<BasicData.SalesLensResponse, BasicData.GetBasicSalesLensesRequest>({
//   api: SalesLensApi.getBasicSalesLenses,
//   searchValue: 'code',
//   form: { uniqueKeys: [], productType: ProductTypeEnum.EndProduct, customerId: null, code: null },
//   isLoad: true,
// });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.RetailOrderDto, Sales.RetailOrderRequest>({
  api: RetailOrderApi.query,
  rowKey: row => row.id ?? 0,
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
      exportRender: row => (row.isPrinted ? 'TRUE' : 'FALSE'),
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
      render: row => {
        return (
          <QButton text type="primary" onClick={() => detail(row.id)}>
            {row.number}
          </QButton>
        );
      },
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
      width: 120,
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
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerPONumber',
      title: '客户PO号',
      width: 150,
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
      width: 8,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeName,
    },
    {
      key: 'storeCityCode',
      title: '门店区号',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeCityCode,
    },
    {
      key: 'customerGroupCode',
      title: '客户组代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.customerGroupCode,
    },
    {
      key: 'customerGroupName',
      title: '客户组名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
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
      key: 'sphR',
      title: 'SPH(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylR',
      title: 'CYL(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'addR',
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
    {
      key: 'axisR',
      title: '轴位(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'pdR',
      title: '瞳距(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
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
      key: 'sphL',
      title: 'SPH(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylL',
      title: 'CYL(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'addL',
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
    {
      key: 'axisL',
      title: '轴位(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'pdL',
      title: '瞳距(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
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
    {
      key: 'coating',
      title: '焗色',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'tintingColor',
      title: '茶色',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'mirror',
      title: '水银',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'tintingCode',
      title: '染色',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'tintingName',
      title: '染色名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'uv',
      title: 'UV',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.uv} disabled />;
      },
    },
    {
      key: 'hard',
      title: '加硬',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.hard} disabled />;
      },
    },
    {
      key: 'polish',
      title: '抛光',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.polish} disabled />;
      },
    },
    {
      key: 'auro',
      title: '彩边',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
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
    {
      key: 'lastModifier',
      title: () => $t('Common.LastModifier'),
      width: 100,
      align: 'center',
    },
    {
      key: 'lastModificationTime',
      title: () => $t('Common.LastModificationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.lastModificationTime),
    },
  ],
  form: {
    uniqueKeys: [],
    group: route.query.group as string | null,
    notInIds: [],
    number: null,
    outArea: null,
    customerOrderNumber: null,
    customerPONumber: null,
    documentaryBarCode: null,
    creator: null,
    creationTimeStart: route.query.creationTimeStart ? (route.query.creationTimeStart as unknown as Date) : prevMonthDate(3),
    creationTimeEnd: route.query.creationTimeEnd ? (route.query.creationTimeEnd as unknown as Date) : endOfDay(),
    finishedOnStart: null,
    finishedOnEnd: null,
    status: '',
    storeId: null,
    storeCityCode: null,
    customerGroupId: Number(route.query.customerGroupId) || null,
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
      type: 'Text',
      field: 'storeCityCode',
      label: '门店区号',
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
      type: 'Select',
      field: 'coating',
      label: '焗色',
      componentProps() {
        return {
          options: state.processes.filter(x => x.type == ProcessTypeEnum.Coating),
          valueField: 'code',
          labelField: 'code',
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
      field: ['finishedOnStart', 'finishedOnEnd'],
      label: '完成时间',
    },
  ],
});
const summaryColumns: DataTableCreateSummary = (pageData: Array<Sales.RetailOrderDto>) => {
  return {
    qtyR: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qtyR ?? 0), 0)
      ),
    },
    leaveStockQtyR: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.leaveStockQtyR ?? 0), 0)
      ),
    },
    qtyL: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qtyL ?? 0), 0)
      ),
    },
    leaveStockQtyL: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.leaveStockQtyL ?? 0), 0)
      ),
    },
  };
};
const importFormRef = ref();
const unFinishFormRef = ref();
const unCheckFormRef = ref();
const cancelFormRef = ref();
const barCodePrintFormRef = ref();
const warrantyCardPrintFormRef = ref();
const bagPrintFormRef = ref();
const rxBagPrintFormRef = ref();
const scanExportFormRef = ref();
const addRetailOrderTrackingFormRef = ref();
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
  await ProcessApi.getBasicProcesses().then(res => {
    state.processes = res.data;
  });
};
const add = () => {
  routerPush({ name: 'sales_retail-order-detail', query: { title: '添加散镜订单', action: ActionEnum.ADD } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个散镜订单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'sales_retail-order-detail', query: { title: '散镜订单详情' + (row?.number ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const check = (id?: number) => {
  action(id, (ids: Array<number>) => {
    RetailOrderApi.check(ids).then(() => {
      //window.$message?.success('审核成功');
      refresh();
    });
  });
};
const finish = (id?: number) => {
  action(id, (ids: Array<number>) => {
    RetailOrderApi.finish(ids).then(() => {
      //window.$message?.success('审核成功');
      refresh();
    });
  });
};
const unCheck = (id?: number) => {
  action(id, (ids: Array<number>) => {
    unCheckFormRef.value.openDialog(ids);
  });
};
const unFinish = (id?: number) => {
  action(id, (ids: Array<number>) => {
    unFinishFormRef.value.openDialog(ids);
  });
};
const cancel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    cancelFormRef.value.openDialog(ids);
  });
};
const batchModifySalesLens = (id?: number) => {
  action(id, (ids: Array<number>) => {
    RetailOrderApi.batchModifySalesLens(ids).then(() => {
      window.$message?.success('批量更新销售产品成功');
      refresh();
    });
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择散镜订单!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '散镜订单列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const exportSimpleExcel = async () => {
  const simpleTableColumns: Columns<Sales.RetailOrderDto> = [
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
      key: 'number',
      title: '散镜订单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.number;
      },
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'documentaryBarCode',
      title: '跟单条码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuCodeR',
      title: '销售产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeR,
    },
    {
      key: 'spuCodeR',
      title: '产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeR,
    },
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
      key: 'qtyR',
      title: '数量(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuCodeL',
      title: '销售产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeL,
    },
    {
      key: 'spuCodeL',
      title: '产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeL,
    },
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
      key: 'qtyL',
      title: '数量(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
  ];
  exportXlsx({ fileName: '散镜订单简单列表', columns: simpleTableColumns, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const exportYjjdk = (id?: number) => {
  action(id, (ids: Array<number>) => {
    RetailOrderApi.exportYjjdk(ids);
  });
};
const billPrint = (type: string, id?: number) => {
  action(id, (ids: Array<number>) => {
    RetailOrderApi.exportBill(ids, type).then(res => {
      print(res);
      refresh();
    });
  });
};
const tripleInvoicePrint = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个散镜订单!');
      return;
    }
    RetailOrderApi.exportTripleInvoice(ids[0]).then(res => {
      print(res);
      //query();
    });
  });
};
const importFile = () => {
  importFormRef.value.openDialog();
};
const showBarCodePrintForm = () => {
  barCodePrintFormRef.value.openDialog();
};
const showWarrantyCardPrintForm = () => {
  warrantyCardPrintFormRef.value.openDialog();
};
const showBagPrintForm = () => {
  bagPrintFormRef.value.openDialog();
};
const showRxBagPrintForm = () => {
  rxBagPrintFormRef.value.openDialog();
};
const showScanExportForm = () => {
  scanExportFormRef.value.openDialog();
};
// const showScanBillingForm = () => {
//   scanBillingFormRef.value.openDialog();
// };
// const showBillingForm = (id?: number) => {
//   action(id, (ids: Array<number>) => {
//     LeaveStockOrderApi.getByRetailOrderIds(ids).then(res => {
//       let list = res.data.filter(x => x.status == LeaveStockOrderStatusEnum.Checked);
//       routerPush({ name: 'warehouse_leave-stock-order-billing', state: { leaveStockOrders: JSON.stringify(list), productType: ProductTypeEnum.EndProduct } });
//     });
//   });
// };
const showTrackingForm = () => {
  addRetailOrderTrackingFormRef.value.openDialog();
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.status" hasDefault @update:value="refresh">
        <n-tab :tab="$t(`RetailOrderStatusEnum.${item.value}`)" :name="item.value" v-for="item in state.retailOrderStatusDict"></n-tab>
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" :summary="summaryColumns">
      <template #buttons>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" :licenses="license.RetailOrder.System_RetailOrder_Import" @click="importFile">{{ $t('common.import') }}</q-button>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.RetailOrder.System_RetailOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.RetailOrder.System_RetailOrder_Modify" v-if="form.status == RetailOrderStatusEnum.Pending" @click="detail()">
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm @positive-click="check()" v-if="form.status == RetailOrderStatusEnum.Pending">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.RetailOrder.System_RetailOrder_Check">{{ $t('common.audit') }}</q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
        <q-button
          v-if="form.status == RetailOrderStatusEnum.Delivery"
          type="error"
          icon="fluent-mail-inbox-dismiss-24-regular"
          :licenses="license.RetailOrder.System_RetailOrder_UnCheck"
          @click="unCheck()"
        >
          {{ $t('common.unAudit') }}
        </q-button>
        <n-popconfirm @positive-click="finish()" v-if="form.status == RetailOrderStatusEnum.Delivered">
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.RetailOrder.System_RetailOrder_Finish">完成</q-button>
          </template>
          是否完成?
        </n-popconfirm>
        <q-button
          v-if="form.status == RetailOrderStatusEnum.Finished"
          type="error"
          icon="fluent-mail-inbox-dismiss-24-regular"
          :licenses="license.RetailOrder.System_RetailOrder_UnFinish"
          @click="unFinish()"
        >
          退回
        </q-button>
        <q-button type="warning" icon="fluent-apps-add-in-24-regular" @click="showTrackingForm" :licenses="license.RetailOrder.System_RetailOrder_AddTracking">工序录入</q-button>
        <q-button type="danger" icon="fluent-backspace-24-regular" :licenses="license.RetailOrder.System_RetailOrder_Cancel" @click="cancel()" v-if="form.status == RetailOrderStatusEnum.Pending">
          {{ $t('common.cancel') }}
        </q-button>
        <!-- <q-button type="success" icon="fluent-quiz-new-48-regular" :licenses="license.System_RetailOrder_Billing" v-if="form.status == RetailOrderStatusEnum.Finished" @click="showBillingForm()">
          开单
        </q-button>
        <q-button type="success" icon="fluent-quiz-new-48-regular" :licenses="license.System_RetailOrder_Billing" v-if="form.status == RetailOrderStatusEnum.Finished" @click="showScanBillingForm()">
          扫描开单
        </q-button> -->
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportSimpleExcel">导出简单列表</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportYjjdk()">导出出货明细</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="showScanExportForm()">扫描导出</q-button>
        <n-popconfirm :show-icon="false" positive-text="A5" negative-text="A4" @positive-click="billPrint('A5')" @negative-click="billPrint('A4')">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印捡料单</q-button>
          </template>
          打印A4或者A5
        </n-popconfirm>
        <q-button type="print" icon="fluent-print-48-regular" @click="showBarCodePrintForm">条码打印</q-button>
        <q-button type="print" icon="fluent-print-48-regular" @click="showWarrantyCardPrintForm()">质保卡打印</q-button>
        <q-button type="print" icon="fluent-print-48-regular" @click="showBagPrintForm()">STOCK镜袋打印</q-button>
        <q-button type="print" icon="fluent-print-48-regular" @click="tripleInvoicePrint()">打印三联发票</q-button>
        <q-button type="print" icon="fluent-print-48-regular" @click="showRxBagPrintForm()">RX镜袋打印</q-button>
      </template>
    </q-table>
    <import-form ref="importFormRef" @refresh="refresh"></import-form>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.RetailOrder.System_RetailOrder_Cancel" :audit-action="RetailOrderApi.cancel" @refresh="refresh"></AuditActionForm>
    <AuditActionForm ref="unFinishFormRef" title="弃完" :licenses="license.RetailOrder.System_RetailOrder_UnFinish" :audit-action="RetailOrderApi.unFinish" @refresh="refresh"></AuditActionForm>
    <AuditActionForm ref="unCheckFormRef" title="弃审" :licenses="license.RetailOrder.System_RetailOrder_UnCheck" :audit-action="RetailOrderApi.unCheck" @refresh="refresh"></AuditActionForm>
    <bar-code-print-form ref="barCodePrintFormRef"></bar-code-print-form>
    <warranty-card-print-form ref="warrantyCardPrintFormRef"></warranty-card-print-form>
    <bag-print-form ref="bagPrintFormRef"></bag-print-form>
    <rx-bag-print-form ref="rxBagPrintFormRef"></rx-bag-print-form>
    <scan-export-form ref="scanExportFormRef"></scan-export-form>
    <AddRetailOrderTrackingForm ref="addRetailOrderTrackingFormRef"></AddRetailOrderTrackingForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
