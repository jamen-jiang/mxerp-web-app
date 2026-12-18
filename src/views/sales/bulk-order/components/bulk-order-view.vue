<script lang="tsx" setup>
import BulkOrderApi from '@/api/bulk-order';
import CustomerGroupApi from '@/api/customer-group.js';
import SalesSpuApi from '@/api/sales-spu';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import { Columns } from '@/components/table/types';
import { license } from '@/constants/license';
import { ActionEnum, BulkOrderStatusEnum, QtyTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { useEventBus } from '@/utils/event-bus';
import { print } from '@/utils/print';
import { exportXlsx } from '@/utils/xlsx';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import dayjs from 'dayjs';
import type { DataTableCreateSummary } from 'naive-ui';
import { useRoute } from 'vue-router';
import BatchModifyCreationTimeForm from './batch-modify-creation-time-form.vue';
import BatchModifyForm from './batch-modify-form.vue';
defineOptions({ name: 'BulkOrder' });
useEventBus('bulk-order-change', () => refresh());
useEventBus('bulk-order-item-assign', () => refresh());
const route = useRoute();
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const dictionaryStore = useDictionaryStore();

const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    salesSpus: [] as Base.ComboBoxItem[],
    suppliers: [] as BasicData.SupplierDto[],
    warehouses: [] as BasicData.WarehouseDto[],
    productTypeDict: enumStore.getItems('ProductTypeEnum'),
    bulkOrderStatusDict: enumStore.getItems('BulkOrderStatusEnum'),
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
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
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueKeys: [], code: null },
  isLoad: true,
});
// const salesLensProps = useSelect<BasicData.SalesLensResponse, BasicData.GetBasicSalesLensesRequest>({
//   api: SalesLensApi.getBasicSalesLenses,
//   searchValue: 'code',
//   form: { uniqueKeys: [], productType: props.productType, storeId: null, code: null },
//   isLoad: true,
// });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.BulkOrderDto, Sales.BulkOrderRequest>({
  api: BulkOrderApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      type: 'expand',
      width: 30,
      fixed: 'left',
      renderExpand: row => {
        if ((!row.bulkOrderItems || row.bulkOrderItems.length <= 0) && (row.qty ?? 0) > 0) {
          bulkOrderItems(row);
        }
        return <QTable flexHeight={false} data={row.bulkOrderItems} rowKey={(row: Sales.BulkOrderItemDto) => row.id ?? 0} columns={itemColumns.value}></QTable>;
      },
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
      key: 'isAssign',
      title: '是否分配',
      width: 80,
      align: 'center',
      fixed: 'left',
      render: row => {
        return <QSwitch value={row.isAssign} disabled />;
      },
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
      key: 'storeCode',
      title: '门店代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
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
      fixed: 'left',
      render: row => row.storeName,
    },
    {
      key: 'number',
      title: '批量订单号',
      width: 170,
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
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'customerPONumber',
      title: '客户PO号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'orderRef',
      title: '公司订单编号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    // {
    //   key: 'customerSerialNumber',
    //   title: '客户流水号',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   fixed: 'left',
    // },
    {
      key: 'transportWay',
      title: '运输方式',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return dictionaryStore.getLabel('TransportWay', row.transportWay);
      },
    },
    {
      key: 'creationTime',
      title: () => '接单时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'deliveryOn',
      title: '预出货时间',
      width: 90,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.deliveryOn) {
          const targetStart = dayjs(row.deliveryOn).startOf('day');
          const baseStart = dayjs(new Date()).startOf('day');
          const diffDays = targetStart.diff(baseStart, 'day');
          return <NText type={Math.abs(diffDays) > 7 ? 'error' : 'success'}>{dayjs(row.deliveryOn).format('YYYY-MM-DD')}</NText>;
        } else {
          return '';
        }
      },
    },
    {
      key: 'qty',
      title: '订单数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.qty;
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showBulkOrderSkuInfoView(row.id ?? 0, QtyTypeEnum.Qty)}>
            {row.qty}
          </QButton>
        );
      },
    },
    {
      key: 'deductQty',
      title: '抽仓数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.deductQty;
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showBulkOrderSkuInfoView(row.id ?? 0, QtyTypeEnum.DeductQty)}>
            {row.deductQty}
          </QButton>
        );
      },
    },
    {
      key: 'customizedQty',
      title: '订购数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.customizedQty;
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showBulkOrderSkuInfoView(row.id ?? 0, QtyTypeEnum.CustomizedQty)}>
            {row.customizedQty}
          </QButton>
        );
      },
    },
    {
      key: 'leaveStockQty',
      title: '已出货数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.leaveStockQty;
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showBulkOrderSkuInfoView(row.id ?? 0, QtyTypeEnum.LeaveStockQty)}>
            {row.leaveStockQty}
          </QButton>
        );
      },
    },
    {
      key: 'oweQty',
      title: '欠数',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.oweQty;
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showBulkOrderSkuInfoView(row.id ?? 0, QtyTypeEnum.OweQty)}>
            {row.oweQty}
          </QButton>
        );
      },
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`BulkOrderStatusEnum.${row.status}`);
      },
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
    // {
    //   key: 'finishedTime',
    //   title: '完成时间',
    //   width: 160,
    //   align: 'center',
    // },
    {
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center',
    },
  ],
  form: {
    uniqueKeys: [],
    productType: props.productType,
    group: route.query.group as string | null,
    number: null,
    customerOrderNumber: null,
    customerPONumber: null,
    orderRef: null,
    customerSerialNumber: null,
    creator: null,
    creationTimeStart: route.query.creationTimeStart ? (route.query.creationTimeStart as unknown as Date) : prevMonthDate(3),
    creationTimeEnd: route.query.creationTimeEnd ? (route.query.creationTimeEnd as unknown as Date) : endOfDay(),
    status: '',
    isConfirm: null,
    storeId: null,
    customerGroupId: Number(route.query.customerGroupId) || null,
    salesSpuCode: null,
    customerSpuCode: null,
    customerSpuBagNumber: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    deliveryOnStart: null,
    deliveryOnEnd: null,
  },
  searchColumns: () => [
    {
      type: 'Radio',
      field: 'isConfirm',
      label: '是否确认',
    },
    {
      type: 'Text',
      field: 'number',
      label: '订单号',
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
      field: 'orderRef',
      label: '公司订单编号',
    },
    {
      type: 'Text',
      field: 'customerSerialNumber',
      label: '客户流水号',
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
      field: 'salesSpuCode',
      label: '销售产品',
      componentProps() {
        return {
          options: state.salesSpus,
          // labelField: 'code',
          // valueField: 'code',
        };
        // return {
        //   options: salesLensProps.options.value,
        //   valueField: 'code',
        //   onScroll: salesLensProps.scroll,
        //   onSearch: salesLensProps.search,
        //   renderLabel: (option: BasicData.SalesLensResponse) => `${option.code}(${option.storeCode})`,
        // };
      },
    },
    {
      type: 'Text',
      field: 'customerSpuCode',
      label: '客人产品代码',
    },
    {
      type: 'Text',
      field: 'customerSpuBagNumber',
      label: '客人产品镜袋编号',
    },
    {
      type: 'Select',
      field: 'spuId',
      label: '产品',
      componentProps() {
        return {
          options: spuProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: spuProps.scroll,
          onSearch: spuProps.search,
          renderLabel: (option: BasicData.SpuDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'supplierId',
      label: '供应商',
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
      field: 'warehouseId',
      label: '仓库',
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
      type: 'Text',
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
      field: ['deliveryOnStart', 'deliveryOnEnd'],
      label: '预出货时间',
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Sales.BulkOrderDto> = pageData => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
    deductQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.deductQty ?? 0), 0)
      ),
    },
    customizedQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.customizedQty ?? 0), 0)
      ),
    },
    leaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.leaveStockQty ?? 0), 0)
      ),
    },
    oweQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.oweQty ?? 0), 0)
      ),
    },
  };
};
const itemColumns = ref<Columns<Sales.BulkOrderItemDto>>([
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
    key: 'operate',
    title: () => $t('common.action'),
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    fixed: 'left',
    render: row => {
      const buttonGroup = [];
      if (form.value.status == BulkOrderStatusEnum.Pending || form.value.status == '') {
        buttonGroup.push(
          <QButton type="primary" size="tiny" onClick={() => showPlan(row)}>
            查看计划
          </QButton>
        );
      }
      if (form.value.status != BulkOrderStatusEnum.Pending) {
        buttonGroup.push(
          <QButton type="primary" size="tiny" onClick={() => showBatch(row)}>
            查看批次
          </QButton>
        );
      }
      return <NSpace>{buttonGroup}</NSpace>;
    },
  },
  {
    key: 'isAssign',
    title: '是否分配',
    width: 80,
    align: 'center',
    fixed: 'left',
    render: row => {
      return <QSwitch value={row.isAssign} disabled />;
    },
  },
  {
    key: 'isConfirm',
    title: '是否确认',
    width: 80,
    align: 'center',
    fixed: 'left',
    render: row => {
      return <QSwitch value={row.isConfirm} disabled />;
    },
  },
  {
    key: 'salesSpuCode',
    title: '销售产品代码',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.salesSpuCode,
  },
  {
    key: 'salesSpuName',
    title: '销售产品名称',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.salesSpuName,
  },
  {
    key: 'spuCode',
    title: '产品代码',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.spuCode,
  },
  {
    key: 'spuName',
    title: '产品名称',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.spuName,
  },
  {
    key: 'supplierCode',
    title: '供应商',
    width: 80,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.supplierCode,
  },
  {
    key: 'warehouseCode',
    title: '仓库代码',
    width: 80,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.warehouseCode,
  },
  {
    key: 'qty',
    title: '订单数量',
    width: 100,
    align: 'center',
    exportRender(row) {
      return row.qty;
    },
    render: row => {
      return (
        <QButton text type="primary" onClick={() => showSkuInfoView(row, QtyTypeEnum.Qty)}>
          {row.qty}
        </QButton>
      );
    },
  },
  {
    key: 'deductQty',
    title: '抽仓数量',
    width: 100,
    align: 'center',
    exportRender(row) {
      return row.deductQty;
    },
    render: row => {
      return (
        <QButton text type="primary" onClick={() => showSkuInfoView(row, QtyTypeEnum.DeductQty)}>
          {row.deductQty}
        </QButton>
      );
    },
  },
  {
    key: 'customizedQty',
    title: '订购数量',
    width: 100,
    align: 'center',
    exportRender(row) {
      return row.customizedQty;
    },
    render: row => {
      return (
        <QButton text type="primary" onClick={() => showSkuInfoView(row, QtyTypeEnum.CustomizedQty)}>
          {row.customizedQty}
        </QButton>
      );
    },
  },
  {
    key: 'leaveStockQty',
    title: '已出货数量',
    width: 100,
    align: 'center',
    exportRender(row) {
      return row.leaveStockQty;
    },
    render: row => {
      return (
        <QButton text type="primary" onClick={() => showSkuInfoView(row, QtyTypeEnum.LeaveStockQty)}>
          {row.leaveStockQty}
        </QButton>
      );
    },
  },
  {
    key: 'oweQty',
    title: '欠数',
    width: 100,
    align: 'center',
    exportRender(row) {
      return row.oweQty;
    },
    render: row => {
      return (
        <QButton text type="primary" onClick={() => showSkuInfoView(row, QtyTypeEnum.OweQty)}>
          {row.oweQty}
        </QButton>
      );
    },
  },
  {
    key: 'salesSpuDescription',
    title: '销售产品描述',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.salesSpuDescription,
  },
  {
    key: 'customerSpuCode',
    title: '客人产品代码',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.customerSpuCode,
  },
  {
    key: 'customerSpuBagNumber',
    title: '客人产品镜袋编号',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.customerSpuBagNumber,
  },
  {
    key: 'brandCode',
    title: '品牌代码',
    width: 80,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.brandCode,
  },
  {
    key: 'brandName',
    title: '品牌名称',
    width: 80,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.brandName,
  },
  {
    key: 'packetInfo',
    title: '包装信息',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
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
]);
const importFormRef = ref();
const skuInfoViewRef = ref();
const batchModifyFormRef = ref();
const batchModifyCreationTimeFormRef = ref();
const unPassFormRef = ref();
const cancelFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(props.productType).then(res => {
    state.salesSpus = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const bulkOrderItems = (row: Sales.BulkOrderDto) => {
  BulkOrderApi.getItems(row.id ?? 0).then(res => {
    row.bulkOrderItems = res.data;
  });
};
const add = () => {
  routerPush({ name: 'sales_bulk-order-detail', query: { title: '添加批量订单', action: ActionEnum.ADD, productType: props.productType } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个批量订单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'sales_bulk-order-detail', query: { title: `批量订单详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const batchModify = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    batchModifyFormRef.value.openDialog(ids);
  });
};
const batchModifyCreationTime = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    batchModifyCreationTimeFormRef.value.openDialog(ids);
  });
};
const pass = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    BulkOrderApi.pass(ids).then(() => {
      refresh();
      window.$message?.success('通过成功!');
    });
  });
};
const unPass = (id?: number) => {
  action(id, (ids: Array<number>) => {
    unPassFormRef.value.openDialog(ids);
  });
};
const cancel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    cancelFormRef.value.openDialog(ids);
  });
};
const automaticAssign = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    BulkOrderApi.automaticAssign(ids).then(() => {
      window.$message?.success('分配成功!');
      refresh();
    });
  });
};
const allCustomized = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    BulkOrderApi.allCustomized(ids).then(() => {
      window.$message?.success('分配成功!');
      refresh();
    });
  });
};
// const leaveStockOrderGenerate = (id?: number) => {
//   action(id, (ids: Array<number>) => {
//     if (ids.length > 1) {
//       window.$message?.error('只能选择一个批量订单!');
//       return;
//     }
//     const row = state.response.items.find(x => x.id == ids[0]);
//     routerPush({ name: routeName('sales_leave-stock-order-generate'), query: { title: '生成出库单' + row?.number ?? '', id: row?.id } });
//   });
// };
// const finish = (row?: BulkOrderDto) => {
//   action(row, (rows: Array<BulkOrderDto>) => {
//     BulkOrderApi.finish(
//       rows.map(item => {
//         return item.id ?? 0;
//       })
//     ).then(() => {
//       window.$message?.success('完成成功');
//       query();
//     });
//   });
// };
// const leaveStock = (id?: number) => {
//   action(id, (ids: Array<number>) => {
//     if (id) {
//       if (row.type != BulkOrderTypeEnum.Product) {
//         window.$message?.error(`批量订单类型${row.number}不是成品不能出库!`);
//         return;
//       }
//       router.push({
//         path: '/StockModule/LeaveStockOrder/Detail',
//         query: { tagsViewName: `批量订单${rows[0].number}出库`, action: ActionEnum.ADD, businessOrderType: LeaveStockBusinessOrderTypeEnum.BulkOrder, businessOrderId: rows[0].id },
//       });
//     } else {
//       BulkOrderApi.batchLeaveStock(
//         rows.map(item => {
//           return item.id ?? 0;
//         })
//       ).then(async res => {
//         if (res && res.data) {
//           await query();
//           window.$message
//             ?.confirm('是否打印捡料单?', '提示', {
//               confirmButtonText: '确认',
//               cancelButtonText: '取消',
//               type: 'warning',
//             })
//             .then(async () => {
//               await LeaveStockOrderApi.exportLeaveStockBill(
//                 res.data.map(item => {
//                   return item.id ?? 0;
//                 })
//               ).then(blob => {
//                 store.socket.socket?.send(blob);
//               });
//             });
//         }
//       });
//     }
//   });
// };
// const invoicePrint = async (id?: number) => {
//   action(id, (ids: Array<number>) => {
//     BulkOrderApi.exportInvoice(ids).then(res => {
//       // socketStore.socket?.send(res);
//     });
//   });
// };
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择批量订单!');
      return undefined;
    }
  }
  callBack(ids);
};
const showSkuInfoView = async (row: Sales.BulkOrderItemDto, type?: QtyTypeEnum) => {
  const request: Base.SkuInfoViewRequest = { isSales: true, qtyType: type, productType: props.productType, skuInfos: row.skuInfos };
  skuInfoViewRef.value.openDialog(request);
};
const showBulkOrderSkuInfoView = async (id: number, type?: QtyTypeEnum) => {
  await BulkOrderApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { isSales: true, qtyType: type, productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  await exportXlsx({
    fileName: '批量订单列表',
    columns: tableColumns.value,
    data: data.value,
    uniqueKeys: form.value.uniqueKeys,
    rowKey: rowKey,
  });
};
const importFile = () => {
  importFormRef.value.openDialog();
};
const exportYjjdkExcel = (id: number | undefined, type: string) => {
  action(id, (ids: Array<number>) => {
    BulkOrderApi.exportYjjdk(ids, type);
  });
};
const showBatch = (row: Sales.BulkOrderItemDto) => {
  routerPush({ name: 'sales_bulk-order-item-batch', query: { productType: props.productType, bulkOrderItemId: row.id } });
};
const showPlan = (row: Sales.BulkOrderItemDto) => {
  routerPush({ name: 'sales_bulk-order-item-plan', query: { productType: props.productType, bulkOrderItemId: row.id } });
};
const exportPickingBill = async (id?: number) => {
  action(id, async (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个批量订单!');
      return;
    }
    await BulkOrderApi.exportPickingBill(ids[0]).then(res => {
      print(res);
    });
  });
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.status" hasDefault @update:value="refresh">
        <n-tab v-for="item in state.bulkOrderStatusDict" :tab="$t(`BulkOrderStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" :summary="summaryColumns">
      <template #buttons>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" :licenses="license.BulkOrder.System_BulkOrder_Import" @click="importFile">
          {{ $t('common.import') }}
        </q-button>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.BulkOrder.System_BulkOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button v-if="form.status == BulkOrderStatusEnum.Pending" type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.BulkOrder.System_BulkOrder_Modify" @click="detail()">
          {{ $t('common.modify') }}
        </q-button>
        <q-button
          v-if="form.status == BulkOrderStatusEnum.Pending"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.BulkOrder.System_BulkOrder_BatchModify"
          @click="batchModify()"
        >
          批量更新
        </q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.BulkOrder.System_BulkOrder_BatchModifyCreationTime" @click="batchModifyCreationTime()">
          批量更新创建时间
        </q-button>
        <!-- <n-popconfirm v-if="form.status != BulkOrderStatusEnum.Canceled" @positive-click="batchModifySalesLens()">
          <template #trigger>
            <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.System_BulkOrder_BatchModifySalesLens">批量更新销售产品</q-button>
          </template>
          是否批量更新销售产品?
        </n-popconfirm> -->
        <n-popconfirm v-if="form.status == BulkOrderStatusEnum.Pending" @positive-click="automaticAssign()">
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrder.System_BulkOrder_AutomaticAssign">自动分配</q-button>
          </template>
          是否自动分配?
        </n-popconfirm>
        <n-popconfirm v-if="form.status == BulkOrderStatusEnum.Pending" @positive-click="allCustomized()">
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrder.System_BulkOrder_AllCustomized">全订购</q-button>
          </template>
          是否通全订购?
        </n-popconfirm>
        <!-- <n-popconfirm v-if="form.status == BulkOrderStatusEnum.Pending" @positive-click="pass()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrder.System_BulkOrder_Pass">通过</q-button>
          </template>
          是否通过?
        </n-popconfirm>
        <q-button v-if="form.status == BulkOrderStatusEnum.Delivery" type="error" icon="fluent-mail-inbox-dismiss-24-regular" :licenses="license.BulkOrder.System_BulkOrder_UnPass" @click="unPass()">
          退回
        </q-button> -->
        <q-button v-if="form.status == BulkOrderStatusEnum.Pending" type="danger" icon="fluent-backspace-24-regular" :licenses="license.BulkOrder.System_BulkOrder_Cancel" @click="cancel()">
          {{ $t('common.cancel') }}
        </q-button>
        <!--
 <q-button
        v-if="state.request.query.status == BulkOrderStatusEnum.Delivery"
        type="success"
        icon="fluent-apps-add-in-24-regular"
        @click="leaveStockOrderGenerate()"
        :licenses="license.SYS_BULKORDER_GETLEAVESTOCKORDERGENERATE"
      >
        生成出库单
      </q-button>
-->
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="print" icon="fluent-print-48-regular" @click="exportPickingBill()">预览捡料单</q-button>
        <!-- <n-popconfirm v-if="state.request.query.status == BulkOrderStatusEnum.Finished" @positive-click="invoicePrint()">
        <template #trigger>
          <q-button type="print" icon="fluent-print-48-regular">打印发票</q-button>
        </template>
        是否打印发票?
      </n-popconfirm> -->
        <n-popconfirm :show-icon="false" positive-text="POI" negative-text="COL" @positive-click="exportYjjdkExcel(undefined, 'POI')" @negative-click="exportYjjdkExcel(undefined, 'COL')">
          <template #trigger>
            <q-button type="export" icon="fluent-expand-up-right-28-regular">散镜订单格式导出</q-button>
          </template>
          导出COL或者POI
        </n-popconfirm>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <import-form ref="importFormRef" title="销批量订单导入" :import="file => BulkOrderApi.import(props.productType, file)" @refresh="refresh"></import-form>
    <AuditActionForm ref="unPassFormRef" title="弃通" :licenses="license.BulkOrder.System_BulkOrder_UnPass" :audit-action="BulkOrderApi.unPass" @refresh="refresh"></AuditActionForm>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.BulkOrder.System_BulkOrder_Cancel" :audit-action="BulkOrderApi.cancel" @refresh="refresh"></AuditActionForm>
    <BatchModifyForm ref="batchModifyFormRef" @refresh="refresh"></BatchModifyForm>
    <BatchModifyCreationTimeForm ref="batchModifyCreationTimeFormRef" @refresh="refresh"></BatchModifyCreationTimeForm>
  </q-view>
</template>

<style lang="scss"></style>

<style scoped lang="scss"></style>
