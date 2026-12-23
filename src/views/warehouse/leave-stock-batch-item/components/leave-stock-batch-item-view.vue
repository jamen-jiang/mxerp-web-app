<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import LeaveStockBatchItemApi from '@/api/leave-stock-batch-item';
import { ActionEnum, LeaveStockBatchStatusEnum, ProductTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { exportXlsx } from '@/utils/xlsx';
import type { DataTableCreateSummary } from 'naive-ui';
import ExportDetailForm from './export-detail-form.vue';

defineOptions({ name: 'LeaveStockBatchItem' });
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
    leaveStockBatchStatusDict: enumStore.getItems('LeaveStockBatchStatusEnum'),
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());

const textColumn = (key: keyof Warehouse.LeaveStockBatchItemExpandedDto, title: string, width = 120) => {
  return {
    key,
    title,
    width,
    align: 'center' as const,
    ellipsis: { tooltip: true },
    render: (row: Warehouse.LeaveStockBatchItemExpandedDto) => (row[key] as string | undefined) ?? '',
  };
};

const leaveStockBatchDetail = (row: Warehouse.LeaveStockBatchItemExpandedDto) => {
  routerPush({
    name: 'warehouse_leave-stock-batch-detail',
    query: { title: `出库批次详情${row.number ?? ''}`, id: row.leaveStockBatchId, action: ActionEnum.DETAIL },
  });
};

const purchaseBatchDetail = (row: Warehouse.LeaveStockBatchItemExpandedDto) => {
  routerPush({
    name: 'purchase_purchase-batch-detail',
    query: { title: `采购批次详情${row.purchaseBatchNumber ?? ''}`, id: row.purchaseBatchId, action: ActionEnum.DETAIL },
  });
};

const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.LeaveStockBatchItemExpandedDto, Warehouse.LeaveStockBatchItemQueryRequest>({
  api: LeaveStockBatchItemApi.query,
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
    {
      key: 'number',
      title: '出库批次号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => leaveStockBatchDetail(row)}>
            {row.number}
          </QButton>
        );
      },
    },
    {
      key: 'purchaseBatchNumber',
      title: '采购批次号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => purchaseBatchDetail(row)}>
            {row.purchaseBatchNumber}
          </QButton>
        );
      },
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
    textColumn('relationNumber', '关联号', 170),
    textColumn('relationCustomerOrderNumber', '关联客户单号', 150),
    textColumn('relationCustomerPONumber', '关联客户PO号', 150),
    textColumn('relationOrderRef', '关联公司订单编号', 150),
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
        return $t(`LeaveStockBatchStatusEnum.${row.status}`);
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
      key: 'leaveStockQty',
      title: '出库数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'billingQty',
      title: '账单数量',
      width: 100,
      align: 'center',
    },
    textColumn('remark', '备注', 250),
    textColumn('printer', '打印人', 100),
    {
      key: 'printedTime',
      title: '打印时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.printedTime),
    },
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
    purchaseBatchNumber: null,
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
    isPrinted: null,
    status: LeaveStockBatchStatusEnum.Pending,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '出库批次号',
    },
    {
      type: 'Text',
      field: 'purchaseBatchNumber',
      label: '采购批次号',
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
      type: 'Radio',
      field: 'isPrinted',
      label: '是否打印',
    },
    {
      type: 'Select',
      field: 'status',
      label: '状态',
      componentProps() {
        return { options: state.leaveStockBatchStatusDict };
      },
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Warehouse.LeaveStockBatchItemExpandedDto> = pageData => {
  const sum = (getter: (row: Warehouse.LeaveStockBatchItemExpandedDto) => number | null | undefined) => pageData.reduce((prevValue, row) => prevValue + (getter(row) ?? 0), 0);
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.qty)
      ),
    },
    leaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.leaveStockQty)
      ),
    },
    billingQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        sum(row => row.billingQty)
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
  exportXlsx({ fileName: '出库批次项列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const exportDetailFormRef = ref();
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
    window.$message?.error('请选择出库批次项!');
    return undefined;
  }
  return uniqueKeys;
};
const exportDetailExcel = () => {
  const uniqueKeys = getSelectedUniqueKeys();
  if (!uniqueKeys) return;
  exportDetailFormRef.value.openDialog(uniqueKeys);
};
const exportPackingList = () => {
  const uniqueKeys = getSelectedUniqueKeys();
  if (!uniqueKeys) return;
  LeaveStockBatchItemApi.exportPackingList(uniqueKeys);
};

onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.status" type="card" hasDefault @update:value="refresh">
        <n-tab v-for="item in state.leaveStockBatchStatusDict" :tab="$t(`LeaveStockBatchStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" :summary="summaryColumns">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button v-if="props.productType != ProductTypeEnum.Accessory" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()">导出明细</q-button>
        <q-button v-if="props.productType == ProductTypeEnum.EndProduct" type="export" icon="fluent-expand-up-right-28-regular" @click="exportPackingList()">导出装箱明细</q-button>
      </template>
    </q-table>
    <ExportDetailForm ref="exportDetailFormRef"></ExportDetailForm>
  </q-view>
</template>

<style lang="scss"></style>

<style scoped lang="scss"></style>
