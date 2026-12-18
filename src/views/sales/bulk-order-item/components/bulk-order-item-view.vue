<script lang="tsx" setup>
import BulkOrderItemApi from '@/api/bulk-order-item';
import CustomerGroupApi from '@/api/customer-group';
import SalesSpuApi from '@/api/sales-spu';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import { license } from '@/constants/license';
import { ActionEnum, BulkOrderStatusEnum, ProductTypeEnum, QtyTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { useEventBus } from '@/utils/event-bus';
import { exportXlsx } from '@/utils/xlsx';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import dayjs from 'dayjs';
import { DataTableCreateSummary } from 'naive-ui';
defineOptions({ name: 'BulkOrderItem' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
useEventBus('bulk-order-item-assign', () => refresh());
const enumStore = useEnumStore();
const dictionaryStore = useDictionaryStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    salesSpus: [] as Base.ComboBoxItem[],
    suppliers: [] as BasicData.SupplierDto[],
    warehouses: [] as BasicData.WarehouseDto[],
    bulkOrderStatusDict: enumStore.getItems('BulkOrderStatusEnum'),
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueKeys: [], code: null },
  isLoad: true,
});
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  isLoad: true,
});
// const salesLensProps = useSelect<BasicData.SalesLensResponse, BasicData.GetBasicSalesLensesRequest>({
//   api: SalesLensApi.getBasicSalesLenses,
//   searchValue: 'code',
//   form: { uniqueKeys: [], productType: props.productType, customerId: null, code: null },
//   isLoad: true,
// });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.BulkOrderItemQueryDto, Sales.BulkOrderItemQueryRequest>({
  api: BulkOrderItemApi.query,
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
      key: 'id',
      title: 'Id',
      align: 'center',
      width: 100,
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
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
      key: 'number',
      title: '批量订单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => bulkOrderDetail(row.id)}>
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
      //fixed: 'left',
    },
    {
      key: 'customerPONumber',
      title: '客户PO号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      //fixed: 'left',
    },
    {
      key: 'orderRef',
      title: '公司订单编号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      //fixed: 'left',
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
      width: 100,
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
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => (!row.deliveryOn ? '' : dayjs(row.deliveryOn).format('YYYY-MM-DD')),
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
      key: 'packetInfo',
      title: '包装信息',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center',
    },
    {
      key: 'bulkOrderRemark',
      title: '订单备注',
      width: 150,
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
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'right',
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
  ],
  form: {
    uniqueKeys: [],
    id: null,
    productType: props.productType,
    number: null,
    customerOrderNumber: null,
    customerPONumber: null,
    orderRef: null,
    customerSerialNumber: null,
    invoicePrintOnStart: null,
    invoicePrintOnEnd: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    status: '',
    storeId: null,
    customerGroupId: null,
    salesSpuCode: null,
    customerSpuCode: null,
    customerSpuBagNumber: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    isConfirm: null,
  },
  searchColumns: () => [
    {
      type: 'Radio',
      field: 'isConfirm',
      label: '是否确认',
    },
    {
      type: 'Number',
      field: 'id',
      label: 'Id',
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
        //   renderLabel: (option: BasicData.SalesLensResponse) => `${option.code}(${option.customerCode})`,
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
  ],
});
const summaryColumns: DataTableCreateSummary<Sales.BulkOrderItemDto> = pageData => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
    // pendingLeaveStockQty: {
    //   value: h(
    //     'span',
    //     { style: { color: 'red' } },
    //     pageData.reduce((prevValue, row) => prevValue + (row.pendingLeaveStockQty ?? 0), 0)
    //   ),
    // },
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
const skuInfoViewRef = ref();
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
const bulkOrderDetail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个批量订单项!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'sales_bulk-order-detail', query: { title: '批量订单详情' + (row?.number ?? ''), id: row?.bulkOrderId, action: ActionEnum.DETAIL } });
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '批量订单项列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const exportDetailExcel = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    BulkOrderItemApi.exportDetail(ids);
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择批量订单项!');
      return undefined;
    }
  }
  callBack(ids);
};
const showSkuInfoView = async (row: Sales.BulkOrderItemQueryDto, type: QtyTypeEnum) => {
  await BulkOrderItemApi.getSkuInfos(row.id ?? 0).then(res => {
    const request: Base.SkuInfoViewRequest = { isSales: true, qtyType: type, productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
  // let request: Base.SkuInfoViewRequest = { qtyType: type, productType: row.productType };
  // request.skuInfos = row.skuInfos;
  // skuInfoViewRef.value.openDialog(request);
};
const showBatch = (row: Sales.BulkOrderItemQueryDto) => {
  routerPush({ name: 'sales_bulk-order-item-batch', query: { productType: props.productType, bulkOrderItemId: row.id } });
};
const showPlan = (row: Sales.BulkOrderItemQueryDto) => {
  routerPush({ name: 'sales_bulk-order-item-plan', query: { productType: props.productType, bulkOrderItemId: row.id } });
};
const automaticAssign = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    BulkOrderItemApi.automaticAssign(ids).then(() => {
      window.$message?.success('分配成功!');
      refresh();
    });
  });
};
const allCustomized = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    BulkOrderItemApi.allCustomized(ids).then(() => {
      window.$message?.success('分配成功!');
      refresh();
    });
  });
};
const confirm = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    BulkOrderItemApi.confirm(ids).then(() => {
      window.$message?.success('确认成功!');
      refresh();
    });
  });
};
const unConfirm = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    BulkOrderItemApi.unConfirm(ids).then(() => {
      window.$message?.success('取消确认成功!');
      refresh();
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
        <n-popconfirm
          v-if="form.status == BulkOrderStatusEnum.Pending || form.status == BulkOrderStatusEnum.Delivery || form.status == BulkOrderStatusEnum.PartialDelivered"
          @positive-click="automaticAssign()"
        >
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrderItem.System_BulkOrderItem_AutomaticAssign">自动分配</q-button>
          </template>
          是否自动分配?
        </n-popconfirm>
        <n-popconfirm
          v-if="form.status == BulkOrderStatusEnum.Pending || form.status == BulkOrderStatusEnum.Delivery || form.status == BulkOrderStatusEnum.PartialDelivered"
          @positive-click="allCustomized()"
        >
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrderItem.System_BulkOrderItem_AllCustomized">全订购</q-button>
          </template>
          是否通全订购?
        </n-popconfirm>
        <n-popconfirm
          v-if="form.status == BulkOrderStatusEnum.Pending || form.status == BulkOrderStatusEnum.Delivery || form.status == BulkOrderStatusEnum.PartialDelivered"
          @positive-click="confirm()"
        >
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrderItem.System_BulkOrderItem_Confirm">确认</q-button>
          </template>
          是否确认?
        </n-popconfirm>
        <n-popconfirm
          v-if="form.status == BulkOrderStatusEnum.Pending || form.status == BulkOrderStatusEnum.Delivery || form.status == BulkOrderStatusEnum.PartialDelivered"
          @positive-click="unConfirm()"
        >
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrderItem.System_BulkOrderItem_UnConfirm">取消确认</q-button>
          </template>
          是否取消确认?
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()" v-if="productType == ProductTypeEnum.EndProduct">导出明细</q-button>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
  </q-view>
</template>
<style lang="scss"></style>

<style scoped lang="scss"></style>
