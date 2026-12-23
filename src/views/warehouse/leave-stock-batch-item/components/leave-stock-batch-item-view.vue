<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import LeaveStockBatchItemApi from '@/api/leave-stock-batch-item';
import SalesSpuApi from '@/api/sales-spu.js';
import SpuApi from '@/api/spu.js';
import StoreApi from '@/api/store.js';
import SupplierApi from '@/api/supplier.js';
import WarehouseApi from '@/api/warehouse.js';
import WorkStepApi from '@/api/work-step.js';
import { Columns } from '@/components/table/types/index.js';
import { ActionEnum, BusinessOrderTypeEnum, LeaveStockBatchStatusEnum, ProductTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { exportXlsx } from '@/utils/xlsx';
import type { DataTableCreateSummary } from 'naive-ui';
import { CSSProperties } from 'vue';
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
    warehouses: [] as Array<BasicData.WarehouseDto>,
    salesSpus: [] as Base.ComboBoxItem[],
    suppliers: [] as Array<BasicData.SupplierDto>,
    workSteps: [] as Array<BasicData.WorkStepDto>,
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
const getColumns = () => {
  let columns: Columns<Warehouse.LeaveStockBatchItemExpandedDto> = [];
  columns.push(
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
    },
    {
      key: 'type',
      title: '类型',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.leaveStockPlanId ? '抽仓' : row.relationType == BusinessOrderTypeEnum.BulkOrder ? '订购' : '抽仓';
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
      key: 'relationCustomerOrderNumber',
      title: '关联客户单号',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      fixed: 'left',
      render: row => (row.relationCustomerOrderNumber as string | undefined) ?? '',
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 100,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.storeCode as string | undefined) ?? '',
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 120,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.storeName as string | undefined) ?? '',
    },
    {
      key: 'customerGroupCode',
      title: '客户组代码',
      width: 100,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.customerGroupCode as string | undefined) ?? '',
    },
    {
      key: 'customerGroupName',
      title: '客户组名称',
      width: 120,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.customerGroupName as string | undefined) ?? '',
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
    {
      key: 'relationNumber',
      title: '关联号',
      width: 170,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.relationNumber as string | undefined) ?? '',
    },
    {
      key: 'relationCustomerPONumber',
      title: '关联客户PO号',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.relationCustomerPONumber as string | undefined) ?? '',
    },
    {
      key: 'relationOrderRef',
      title: '关联公司订单编号',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.relationOrderRef as string | undefined) ?? '',
    },
    {
      key: 'outDepartmentName',
      title: 'Out',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentLeaveStockBatchTracking?.outDepartmentName,
    },
    {
      key: 'inDepartmentName',
      title: 'In',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentLeaveStockBatchTracking?.inDepartmentName,
    },
    {
      key: 'workStepName',
      title: '工序',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentLeaveStockBatchTracking?.workStepName,
    },
    {
      key: 'reason',
      title: '扫描原因',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentLeaveStockBatchTracking?.reason,
    },
    {
      key: 'workStepCreationTime',
      title: '操作时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.currentLeaveStockBatchTracking?.creationTime),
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
    // {
    //   key: 'salesSpuDescription',
    //   title: '销售产品描述',
    //   width: 180,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.salesSpuDescription as string | undefined) ?? '',
    // },
    {
      key: 'customerSpuCode',
      title: '客人产品代码',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.customerSpuCode as string | undefined) ?? '',
    },
    {
      key: 'customerSpuBagNumber',
      title: '客人产品镜袋编号',
      width: 150,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => (row.customerSpuBagNumber as string | undefined) ?? '',
    },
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
    // {
    //   key: 'spuDescription',
    //   title: '产品描述',
    //   width: 180,
    //   align: 'center',
    //   ellipsis: { tooltip: true },
    //   render: row => (row.spuDescription as string | undefined) ?? '',
    // },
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
      key: 'leaveStockQty',
      title: '已出货数量',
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
        return $t(`LeaveStockBatchStatusEnum.${row.status}`);
      },
    }
  );
  state.workSteps.forEach(x => {
    columns.push({
      key: x.code ?? '',
      title: x.code ?? '',
      width: 100,
      align: 'center',
      exportRender: row => {
        return Boolean(row.leaveStockBatchWorkSteps?.find(item => item.workStepCode == x.code)) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={Boolean(row.leaveStockBatchWorkSteps?.find(item => item.workStepCode == x.code))} disabled railStyle={({ checked }) => railStyle(checked, row, x.name ?? '')} />;
      },
    });
  });
  columns.push(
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
    }
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.LeaveStockBatchItemExpandedDto, Warehouse.LeaveStockBatchItemQueryRequest>({
  api: LeaveStockBatchItemApi.query,
  rowKey: row => row.uniqueKey ?? '',
  tableColumns: getColumns(),
  form: {
    uniqueKeys: [],
    productType: props.productType,
    number: null,
    purchaseBatchNumber: null,
    relationType: props.productType == ProductTypeEnum.Accessory ? null : BusinessOrderTypeEnum.BulkOrder,
    relationId: null,
    relationItemId: null,
    relationNumber: null,
    relationCustomerOrderNumber: null,
    relationCustomerPONumber: null,
    relationOrderRef: null,
    storeId: null,
    customerGroupId: null,
    salesSpuCode: null,
    customerSpuCode: null,
    customerSpuBagNumber: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    noInputWorkStepId: null,
    inputWorkStepId: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    finishedTimeStart: null,
    finishedTimeEnd: null,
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
      type: 'Text',
      field: 'relationOrderRef',
      label: '关联公司订单编号',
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
      type: 'Select',
      field: 'noInputWorkStepId',
      label: '未录入工序',
      componentProps() {
        return {
          options: state.workSteps,
          valueField: 'id',
          labelField: 'name',
          renderLabel: (option: BasicData.WorkStepDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'inputWorkStepId',
      label: '已录入工序',
      componentProps() {
        return {
          options: state.workSteps,
          valueField: 'id',
          labelField: 'name',
          renderLabel: (option: BasicData.WorkStepDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Radio',
      field: 'isPrinted',
      label: '是否打印捡料单',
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
      field: ['finishedTimeStart', 'finishedTimeEnd'],
      label: '完成时间',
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
  };
};
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await WorkStepApi.getBasicWorkSteps().then(res => {
    state.workSteps = res.data;
    tableColumns.value = getColumns();
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(props.productType).then(res => {
    state.salesSpus = res.data;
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
const railStyle = (checked: boolean, row: Warehouse.LeaveStockBatchItemExpandedDto, workStepName: string) => {
  const style: CSSProperties = {};
  if (checked) {
    const leaveStockBatchTracking = row.leaveStockBatchTrackings?.find(x => x.workStepName == workStepName);
    if (leaveStockBatchTracking) {
      style.background = '#52c41a';
    }
  }
  return style;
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
