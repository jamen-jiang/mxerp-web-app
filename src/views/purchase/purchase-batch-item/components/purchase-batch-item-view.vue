<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import PurchaseBatchItemApi from '@/api/purchase-batch-item';
import SalesSpuApi from '@/api/sales-spu.js';
import SpuApi from '@/api/spu.js';
import StoreApi from '@/api/store.js';
import SupplierApi from '@/api/supplier.js';
import WarehouseApi from '@/api/warehouse.js';
import { ActionEnum, ProductTypeEnum, PurchaseBatchStatusEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { exportXlsx } from '@/utils/xlsx';
import type { DataTableCreateSummary } from 'naive-ui';
import ExportDetailForm from './export-detail-form.vue';
import ExportDetailSummaryForm from './export-detail-summary-form.vue';

defineOptions({ name: 'PurchaseBatchItem' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  const data = {
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    warehouses: [] as Array<BasicData.WarehouseDto>,
    salesSpus: [] as Base.ComboBoxItem[],
    suppliers: [] as Array<BasicData.SupplierDto>,
    purchaseBatchStatusDict: enumStore.getItems('PurchaseBatchStatusEnum'),
    relationTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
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
const purchaseBatchDetail = (row: Purchase.PurchaseBatchItemExpandedDto) => {
  routerPush({
    name: 'purchase_purchase-batch-detail',
    query: { title: `采购批次详情${row.number ?? ''}`, id: row.purchaseBatchId, action: ActionEnum.DETAIL },
  });
};

const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Purchase.PurchaseBatchItemExpandedDto, Purchase.PurchaseBatchItemQueryRequest>({
  api: PurchaseBatchItemApi.query,
  rowKey: row => row.uniqueKey ?? '',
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
      key: 'relationItemId',
      title: '关联项Id',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.relationItemId;
      },
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'number',
      title: '采购批次号',
      width: 180,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => purchaseBatchDetail(row)}>
            {row.number}
          </QButton>
        );
      },
    },
    {
      key: 'purchaseOrderNumber',
      title: '采购单号',
      width: 170,
      align: 'center',
      ellipsis: { tooltip: true },
      fixed: 'left',
      render: row => row.purchaseOrderNumber,
    },
    {
      key: 'relationType',
      title: '关联类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.relationType ? $t(`BusinessOrderTypeEnum.${row.relationType}`) : row.relationType;
      },
    },
    {
      key: 'relationNumber',
      title: '关联号',
      width: 170,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => {
        return (
          <QButton text type="primary">
            {row.relationNumber}
          </QButton>
        );
      },
    },
    {
      key: 'relationCustomerOrderNumber',
      title: '关联客户单号',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => {
        return row.relationCustomerOrderNumber;
      },
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'relationCustomerPONumber',
      title: '关联客户PO号',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => {
        return row.relationOrderRef;
      },
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'relationOrderRef',
      title: '业务单公司订单编号',
      width: 160,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.relationOrderRef as string | undefined) ?? '',
    },
    {
      key: 'departmentCode',
      title: '部门代码',
      width: 100,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.departmentCode,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'departmentName',
      title: '部门名称',
      width: 120,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.departmentName,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    // {
    //   key: 'companyCode',
    //   title: '公司代码',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.companyCode as string | undefined) ?? '',
    // },
    // {
    //   key: 'companyName',
    //   title: '公司名称',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.companyName as string | undefined) ?? '',
    // },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 100,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.storeCode,
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 120,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.storeName,
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'customerGroupCode',
      title: '客户组代码',
      width: 100,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.customerGroupCode,
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'customerGroupName',
      title: '客户组名称',
      width: 120,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.customerGroupName,
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'salesSpuCode',
      title: '销售产品代码',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.salesSpuCode as string | undefined) ?? '',
    },
    {
      key: 'salesSpuName',
      title: '销售产品名称',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.salesSpuName as string | undefined) ?? '',
    },
    {
      key: 'salesSpuDescription',
      title: '销售产品描述',
      width: 180,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.salesSpuDescription as string | undefined) ?? '',
    },
    // {
    //   key: 'customerSpuCode',
    //   title: '客人产品代码',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.customerSpuCode as string | undefined) ?? '',
    // },
    // {
    //   key: 'customerSpuBagNumber',
    //   title: '客人产品镜袋编号',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.customerSpuBagNumber as string | undefined) ?? '',
    // },
    // {
    //   key: 'brandCode',
    //   title: '品牌代码',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.brandCode as string | undefined) ?? '',
    // },
    // {
    //   key: 'brandName',
    //   title: '品牌名称',
    //   width: 120,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.brandName as string | undefined) ?? '',
    // },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.spuCode as string | undefined) ?? '',
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.spuName as string | undefined) ?? '',
    },
    {
      key: 'spuDescription',
      title: '产品描述',
      width: 180,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.spuDescription as string | undefined) ?? '',
    },
    {
      key: 'supplierCode',
      title: '供应商代码',
      width: 120,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.supplierCode as string | undefined) ?? '',
    },
    {
      key: 'supplierName',
      title: '供应商名称',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.supplierName as string | undefined) ?? '',
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 100,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.warehouseCode as string | undefined) ?? '',
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 120,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.warehouseName as string | undefined) ?? '',
    },
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'purchaseQty',
      title: '已采购数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'leaveStockQty',
      title: '已出货数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'pendingLeaveStockQty',
      title: '待出货数量',
      width: 110,
      align: 'center',
    },
    {
      key: 'canLeaveStockQty',
      title: '可出货数量',
      width: 110,
      align: 'center',
    },
    {
      key: 'oweQty',
      title: '欠数',
      width: 100,
      align: 'center',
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
        return $t(`PurchaseBatchStatusEnum.${row.status}`);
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
      title: '备注',
      width: 250,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.remark as string | undefined) ?? '',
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
    productType: props.productType,
    number: null,
    purchaseOrderNumber: null,
    relationType: null,
    relationId: null,
    relationItemId: null,
    relationNumber: null,
    relationCustomerOrderNumber: null,
    relationCustomerPONumber: null,
    relationOrderRef: null,
    departmentId: null,
    companyId: null,
    storeId: null,
    customerGroupId: null,
    salesSpuCode: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    status: PurchaseBatchStatusEnum.Pending,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '采购批次号',
    },
    {
      type: 'Text',
      field: 'purchaseOrderNumber',
      label: '采购单号',
    },
    {
      type: 'Select',
      field: 'relationType',
      label: '关联类型',
      componentProps() {
        return { options: state.relationTypeDict };
      },
    },
    {
      type: 'Number',
      field: 'relationItemId',
      label: '关联项Id',
    },
    {
      type: 'Text',
      field: 'relationNumber',
      label: '关联号',
    },
    {
      type: 'Text',
      field: 'relationCustomerOrderNumber',
      label: '关联客户单号',
    },
    {
      type: 'Text',
      field: 'relationCustomerPONumber',
      label: '关联客户PO号',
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
        };
      },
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
const summaryColumns: DataTableCreateSummary<Purchase.PurchaseBatchItemExpandedDto> = pageData => {
  const sum = (getter: (row: Purchase.PurchaseBatchItemExpandedDto) => number | null | undefined) => pageData.reduce((prevValue, row) => prevValue + (getter(row) ?? 0), 0);
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.qty)
      ),
    },
    purchaseQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.purchaseQty)
      ),
    },
    leaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.leaveStockQty)
      ),
    },
    oweQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.oweQty)
      ),
    },
    pendingLeaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.pendingLeaveStockQty)
      ),
    },
    canLeaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.canLeaveStockQty)
      ),
    },
  };
};
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(props.productType).then(res => {
    state.salesSpus = res.data;
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '采购批次项列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const exportDetailFormRef = ref();
const exportDetailSummaryFormRef = ref();
const getSelectedUniqueKeys = () => {
  const selectedKeys = new Set(form.value.uniqueKeys as Array<string>);
  const rows = data.value ?? [];
  const uniqueKeys = [
    ...new Set(
      rows
        .filter(row => selectedKeys.has(row.uniqueKey ?? ''))
        .map(row => row.uniqueKey ?? '')
        .filter(Boolean)
    ),
  ];
  if (!uniqueKeys.length) {
    window.$message?.error('请选择采购批次项!');
    return undefined;
  }
  return uniqueKeys;
};
const exportDetailExcel = () => {
  const uniqueKeys = getSelectedUniqueKeys();
  if (!uniqueKeys) return;
  exportDetailFormRef.value.openDialog(uniqueKeys);
};
const exportDetailSummaryExcel = () => {
  const uniqueKeys = getSelectedUniqueKeys();
  if (!uniqueKeys) return;
  exportDetailSummaryFormRef.value.openDialog(uniqueKeys);
};

onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.status" type="card" hasDefault @update:value="refresh">
        <n-tab v-for="item in state.purchaseBatchStatusDict" :tab="$t(`PurchaseBatchStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" :summary="summaryColumns">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button v-if="props.productType != ProductTypeEnum.Accessory" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()">导出明细</q-button>
        <q-button v-if="props.productType != ProductTypeEnum.Accessory" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailSummaryExcel()">导出明细汇总</q-button>
      </template>
    </q-table>
    <ExportDetailForm ref="exportDetailFormRef"></ExportDetailForm>
    <ExportDetailSummaryForm ref="exportDetailSummaryFormRef"></ExportDetailSummaryForm>
  </q-view>
</template>

<style lang="scss"></style>

<style scoped lang="scss"></style>
