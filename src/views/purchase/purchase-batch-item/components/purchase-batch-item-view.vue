<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import PurchaseBatchItemApi from '@/api/purchase-batch-item';
import { ActionEnum, PurchaseBatchStatusEnum, ProductTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { exportXlsx } from '@/utils/xlsx';
import ExportDetailForm from './export-detail-form.vue';
import ExportDetailSummaryForm from './export-detail-summary-form.vue';
import type { DataTableCreateSummary } from 'naive-ui';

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
    businessOrderTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
    purchaseBatchStatusDict: enumStore.getItems('PurchaseBatchStatusEnum'),
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());

const textColumn = (key: keyof Purchase.PurchaseBatchItemExpandedDto, title: string, width = 120) => {
  return {
    key,
    title,
    width,
    align: 'center' as const,
    ellipsis: { tooltip: true },
    render: (row: Purchase.PurchaseBatchItemExpandedDto) => (row[key] as string | undefined) ?? '',
  };
};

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
      key: 'productType',
      title: '产品类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.productType ? $t(`ProductTypeEnum.${row.productType}`) : row.productType;
      },
    },
    textColumn('purchaseOrderNumber', '采购单号', 170),
    textColumn('purchasePlanId', '采购计划Id', 110),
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
    textColumn('relationNumber', '关联号', 170),
    textColumn('relationCustomerOrderNumber', '关联客户单号', 150),
    textColumn('relationCustomerPONumber', '关联客户PO号', 150),
    textColumn('relationOrderRef', '业务单公司订单编号', 160),
    textColumn('departmentCode', '部门代码', 100),
    textColumn('departmentName', '部门名称', 120),
    textColumn('companyCode', '公司代码', 100),
    textColumn('companyName', '公司名称', 150),
    textColumn('storeCode', '门店代码', 100),
    textColumn('storeName', '门店名称', 120),
    textColumn('customerGroupCode', '客户组代码', 100),
    textColumn('customerGroupName', '客户组名称', 120),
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
    textColumn('salesSpuCode', '销售产品代码', 150),
    textColumn('salesSpuName', '销售产品名称', 150),
    textColumn('salesSpuDescription', '销售产品描述', 180),
    textColumn('customerSpuCode', '客人产品代码', 150),
    textColumn('customerSpuBagNumber', '客人产品镜袋编号', 150),
    textColumn('brandCode', '品牌代码', 100),
    textColumn('brandName', '品牌名称', 120),
    textColumn('spuCode', '产品代码', 150),
    textColumn('spuName', '产品名称', 150),
    textColumn('spuDescription', '产品描述', 180),
    textColumn('supplierCode', '供应商代码', 120),
    textColumn('supplierName', '供应商名称', 150),
    textColumn('warehouseCode', '仓库代码', 100),
    textColumn('warehouseName', '仓库名称', 120),
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'purchaseQty',
      title: '采购数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'leaveStockQty',
      title: '出库数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'oweQty',
      title: '欠数',
      width: 100,
      align: 'center',
    },
    {
      key: 'pendingLeaveStockQty',
      title: '待出库数量',
      width: 110,
      align: 'center',
    },
    {
      key: 'canLeaveStockQty',
      title: '可出库数量',
      width: 110,
      align: 'center',
    },
    textColumn('remark', '备注', 250),
    textColumn('finisher', '完成人', 100),
    {
      key: 'finishedTime',
      title: '完成时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.finishedTime),
    },
    textColumn('canceler', '取消人', 100),
    {
      key: 'canceledTime',
      title: '取消时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.canceledTime),
    },
    textColumn('creator', '创建人', 100),
    {
      key: 'creationTime',
      title: '创建时间',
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
    customerSpuCode: null,
    customerSpuBagNumber: null,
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
      field: 'relationType',
      label: '关联类型',
      componentProps() {
        return {
          options: state.businessOrderTypeDict,
          renderLabel: (option: Base.ComboBoxItem) => $t(`BusinessOrderTypeEnum.${option.value}`),
        };
      },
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
      type: 'Text',
      field: 'salesSpuCode',
      label: '销售产品代码',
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
      type: 'Select',
      field: 'status',
      label: '状态',
      componentProps() {
        return { options: state.purchaseBatchStatusDict };
      },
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
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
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
        <q-button v-if="props.productType == ProductTypeEnum.EndProduct" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()">导出明细</q-button>
        <q-button v-if="props.productType == ProductTypeEnum.EndProduct" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailSummaryExcel()">导出明细汇总</q-button>
      </template>
    </q-table>
    <ExportDetailForm ref="exportDetailFormRef"></ExportDetailForm>
    <ExportDetailSummaryForm ref="exportDetailSummaryFormRef"></ExportDetailSummaryForm>
  </q-view>
</template>

<style lang="scss"></style>

<style scoped lang="scss"></style>
