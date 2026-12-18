<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group.js';
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import SalesSpuApi from '@/api/sales-spu.js';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import WorkStepApi from '@/api/work-step';
import { Columns } from '@/components/table/types';
import { license } from '@/constants/license';
import { ActionEnum, BusinessOrderTypeEnum, LeaveStockBatchStatusEnum, ProductTypeEnum, QtyTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { print } from '@/utils/print';
import { exportXlsx } from '@/utils/xlsx';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import dayjs from 'dayjs';
import { DataTableCreateSummary } from 'naive-ui';
import { CSSProperties } from 'vue';
import AddLeaveStockBatchTrackingForm from './add-leave-stock-batch-tracking-form.vue';
import ExportDetailForm from './export-detail-form.vue';
import GenerateEnterStockOrderForm from './generate-enter-stock-order-form.vue';
import GenerateLeaveStockOrderForm from './generate-leave-stock-order-form.vue';
import GenerateLeaveStockOrderFromNumberForm from './generate-leave-stock-order-from-number-form.vue';
import GenerateLeaveStockOrderFromRetailOrderForm from './generate-leave-stock-order-from-retail-order-form.vue';
defineOptions({ name: 'LeaveStockBatch' });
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
    warehouses: [] as Array<BasicData.WarehouseDto>,
    salesSpus: [] as Base.ComboBoxItem[],
    suppliers: [] as Array<BasicData.SupplierDto>,
    workSteps: [] as Array<BasicData.WorkStepDto>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    leaveStockBatchStatusDict: enumStore.getItems('LeaveStockBatchStatusEnum'),
    relationTypeDict:
      props.productType == ProductTypeEnum.EndProduct
        ? enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.BulkOrder || x.value == BusinessOrderTypeEnum.RetailOrder)
        : props.productType == ProductTypeEnum.SemiProduct
          ? enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.BulkOrder)
          : enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.PurchaseRequisitionOrder),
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
const spuColumns = ref<Columns<Warehouse.LeaveStockBatchSpuDto>>([
  {
    key: 'salesSpuCode',
    title: '销售产品代码',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'salesSpuName',
    title: '销售产品名称',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'customerSpuCode',
    title: '客人产品代码',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'customerSpuBagNumber',
    title: '客人产品镜袋编号',
    width: 140,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'brandCode',
    title: '品牌代码',
    width: 100,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'brandName',
    title: '品牌名称',
    width: 100,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'spuCode',
    title: '产品代码',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'spuName',
    title: '产品名称',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
    vif: () => props.productType != ProductTypeEnum.Accessory,
  },
  {
    key: 'supplierCode',
    title: '供应商代码',
    width: 100,
    align: 'center',
    ellipsis: { tooltip: true },
  },
  {
    key: 'supplierName',
    title: '供应商名称',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
  },
  {
    key: 'warehouseCode',
    title: '仓库代码',
    width: 100,
    align: 'center',
    ellipsis: { tooltip: true },
  },
  {
    key: 'warehouseName',
    title: '仓库名称',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
  },
  {
    key: 'qty',
    title: '数量',
    width: 100,
    align: 'center',
  },
  {
    key: 'leaveStockQty',
    title: '已出库数量',
    width: 100,
    align: 'center',
  },
  {
    key: 'billingQty',
    title: '开单片数',
    width: 100,
    align: 'center',
  },
]);
const getColumns = () => {
  let columns: Columns<Warehouse.LeaveStockBatchDto> = [];
  columns.push(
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
        return (
          <QTable
            flexHeight={false}
            data={row.leaveStockBatchSpus ?? []}
            rowKey={(spu: Warehouse.LeaveStockBatchSpuDto) => `${spu.leaveStockBatchId}-${spu.skuId}-${spu.warehouseId}-${spu.salesSpuId ?? 0}-${spu.customerSpuId ?? 0}`}
            columns={spuColumns.value}
          ></QTable>
        );
        // if (row.id && !row.spus) {
        //   loadSpus(row);
        // }
        // return (
        //   <QTable
        //     bordered={false}
        //     flexHeight={false}
        //     style={{ width: '1200px' }}
        //     data={row.spus ?? []}
        //     rowKey={(spu: Warehouse.LeaveStockBatchSpuDto) => `${spu.leaveStockBatchId}-${spu.skuId}-${spu.warehouseId}-${spu.salesSpuId ?? 0}-${spu.customerSpuId ?? 0}`}
        //     columns={spuColumns.value}
        //   ></QTable>
        // );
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
      exportRender: row => (row.isPrinted ? 'TRUE' : 'FALSE'),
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
          <QButton text type="primary" onClick={() => detail(row.id)}>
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
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.relationCustomerOrderNumber;
      },
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'departmentCode',
      title: '部门代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.departmentCode,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'departmentName',
      title: '部门名称',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.departmentName,
      vif: () => props.productType == ProductTypeEnum.Accessory,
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
      vif: () => props.productType != ProductTypeEnum.Accessory,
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
      vif: () => props.productType != ProductTypeEnum.Accessory,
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
      key: 'purchaseBatchNumber',
      title: '采购批次号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => purchaseBatchDetail(row.id)}>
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
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return (
          <QButton text type="primary">
            {row.relationNumber}
          </QButton>
        );
      },
    },
    {
      key: 'relationCustomerPONumber',
      title: '关联客户PO号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.relationCustomerPONumber;
      },
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'relationOrderRef',
      title: '关联公司订单编号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.relationOrderRef;
      },
      vif: () => props.productType != ProductTypeEnum.Accessory,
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
      render: row => (!row.currentLeaveStockBatchTracking?.creationTime ? '' : dayjs(row.currentLeaveStockBatchTracking?.creationTime).format('YYYY-MM-DD HH:mm:ss:SSS')),
    },
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.qty;
      },
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.qty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0)}>
            {row.qty}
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
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.leaveStockQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.LeaveStockQty)}>
            {row.leaveStockQty}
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
        return $t(`LeaveStockBatchStatusEnum.${row.status}`);
      },
    }
  );
  debugger;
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
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.LeaveStockBatchDto, Warehouse.LeaveStockBatchRequest>({
  api: LeaveStockBatchApi.query,
  rowKey: row => row.id ?? 0,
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
    finishedOnStart: null,
    finishedOnEnd: null,
    status: LeaveStockBatchStatusEnum.Pending,
    isPrinted: null,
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
      field: ['finishedOnStart', 'finishedOnEnd'],
      label: '完成时间',
    },
  ],
});
const expandedRowKeys = ref<Array<number | string>>([]);
watch(
  data,
  rows => {
    expandedRowKeys.value = (rows ?? []).map(row => row.id ?? 0);
  },
  { immediate: true }
);
const summaryColumns: DataTableCreateSummary<Warehouse.LeaveStockBatchDto> = pageData => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
    leaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.leaveStockQty ?? 0), 0)
      ),
    },
  };
};
const skuInfoViewRef = ref();
const cancelFormRef = ref();
const generateLeaveStockOrderFormRef = ref();
const generateEnterStockOrderFormRef = ref();
const addLeaveStockBatchTrackingFormRef = ref();
const generateLeaveStockOrderFromNumberFormRef = ref();
const generateLeaveStockOrderFromRetailOrderFormRef = ref();
const exportDetailFormRef = ref();
/** 加载基础数据,字典等 */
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
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个出库批次!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'warehouse_leave-stock-batch-detail', query: { title: `出库批次详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const purchaseBatchDetail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个出库批次!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'purchase_purchase-batch-detail', query: { title: `采购批次详情${row?.purchaseBatchNumber ?? ''}`, id: row?.purchaseBatchId, action: ActionEnum.DETAIL } });
  });
};
const showGenerateLeaveStockOrderForm = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    generateLeaveStockOrderFormRef.value.openDialog(props.productType, ids);
  });
};
const showGenerateEnterStockOrderForm = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个出库批次!');
      return;
    }
    generateEnterStockOrderFormRef.value.openDialog(props.productType, ids);
  });
};
const syncWorkSteps = (id?: number | null) => {
  action(id, async (ids: Array<number>) => {
    await LeaveStockBatchApi.syncWorkSteps(ids).then(() => {
      window.$message?.success('同步成功');
      refresh();
    });
  });
};
// const relationDetail = (row: Warehouse.EnterStockOrderDto) => {
//   if (row.relationType == BusinessOrderTypeEnum.PurchaseOrder) {
//     routerPush({ name: 'warehouse_purchase-order-detail', query: { title: `采购单详情${row.relationNumber}`, id: row?.relationId, action: ActionEnum.DETAIL } });
//   } else if (row.relationType == BusinessOrderTypeEnum.TransferOrder) {
//     routerPush({ name: 'warehouse_transfer-order-detail', query: { title: `调拨单详情${row.relationNumber}`, id: row?.relationId, action: ActionEnum.DETAIL } });
//   } else if (row.relationType == BusinessOrderTypeEnum.TransferLensOrder) {
//     routerPush({ name: 'warehouse_transfer-lens-order-detail', query: { title: `产品转换单详情${row.relationNumber}`, id: row?.relationId, action: ActionEnum.DETAIL } });
//   } else if (row.relationType == BusinessOrderTypeEnum.InventoryOrder) {
//     routerPush({ name: 'warehouse_inventory-order-detail', query: { title: `库存盘点单详情${row.relationNumber}`, id: row?.relationId, action: ActionEnum.DETAIL } });
//   }
// };
const cancel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    cancelFormRef.value.openDialog(ids);
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择出库批次!');
      return undefined;
    }
  }
  callBack(ids);
};
const showSkuInfoView = (id: number, qtyType?: QtyTypeEnum) => {
  LeaveStockBatchApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const billPrint = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    await LeaveStockBatchApi.exportPickingBill(ids).then(res => {
      print(res);
      refresh();
    });
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '出库批次列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const exportDetailExcel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    exportDetailFormRef.value.openDialog(ids);
  });
};
const exportPackingList = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    LeaveStockBatchApi.exportPackingList(ids);
  });
};
const railStyle = (checked: boolean, row: Warehouse.LeaveStockBatchDto, workStepName: string) => {
  const style: CSSProperties = {};
  if (checked) {
    const leaveStockBatchTracking = row.leaveStockBatchTrackings?.find(x => x.workStepName == workStepName);
    if (leaveStockBatchTracking) {
      style.background = '#52c41a';
    }
  }
  return style;
};
const showTrackingForm = () => {
  addLeaveStockBatchTrackingFormRef.value.openDialog();
};
const showScanLeaveStock = () => {
  generateLeaveStockOrderFromNumberFormRef.value.openDialog();
};
const showScanRetailOrderLeaveStock = () => {
  generateLeaveStockOrderFromRetailOrderFormRef.value.openDialog();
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
    <q-table
      sticky-expanded-rows
      v-model:expanded-row-keys="expandedRowKeys"
      :row-key="rowKey"
      :data="data"
      :columns="tableColumns"
      :pagination="pagination"
      v-model:checked-row-keys="form.uniqueKeys"
      :search-form-props="searchFormProps"
      :summary="summaryColumns"
    >
      <template #buttons>
        <q-button
          v-if="form.status == LeaveStockBatchStatusEnum.Pending"
          type="success"
          icon="fluent-mail-inbox-checkmark-24-regular"
          :licenses="license.LeaveStockBatch.System_LeaveStockBatch_GenerateLeaveStockOrder"
          @click="showGenerateLeaveStockOrderForm()"
        >
          生成出库单
        </q-button>
        <q-button type="success" icon="fluent-barcode-scanner-24-regular" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_GenerateLeaveStockOrder" @click="showScanLeaveStock">
          扫描出库
        </q-button>
        <q-button type="success" icon="fluent-barcode-scanner-24-regular" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_GenerateLeaveStockOrder" @click="showScanRetailOrderLeaveStock">
          散镜订单扫描出库
        </q-button>
        <q-button
          v-if="form.status == LeaveStockBatchStatusEnum.Pending"
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.LeaveStockBatch.System_LeaveStockBatch_Cancel"
          @click="cancel()"
        >
          {{ $t('common.cancel') }}
        </q-button>
        <q-button type="error" icon="fluent:pen-sync-48-filled" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_SyncWorkSteps" @click="syncWorkSteps()">同步工序列表</q-button>
        <q-button type="warning" icon="fluent-apps-add-in-24-regular" @click="showTrackingForm" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_AddTracking">工序录入</q-button>
        <n-popconfirm v-if="form.productType != ProductTypeEnum.Accessory" @positive-click="billPrint()">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印捡料单</q-button>
          </template>
          是否打印捡料单?
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button v-if="props.productType == ProductTypeEnum.EndProduct" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()">导出明细</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportPackingList()" v-if="props.productType == ProductTypeEnum.EndProduct">导出装箱明细</q-button>
        <q-button
          v-if="form.status == LeaveStockBatchStatusEnum.Pending"
          type="success"
          icon="fluent-mail-inbox-checkmark-24-regular"
          :licenses="license.LeaveStockBatch.System_LeaveStockBatch_GenerateLeaveStockOrder"
          @click="showGenerateEnterStockOrderForm()"
        >
          生成入库单
        </q-button>
      </template>
    </q-table>
    <GenerateLeaveStockOrderForm ref="generateLeaveStockOrderFormRef" @refresh="refresh"></GenerateLeaveStockOrderForm>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_Cancel" :audit-action="LeaveStockBatchApi.cancel" @refresh="refresh"></AuditActionForm>
    <AddLeaveStockBatchTrackingForm ref="addLeaveStockBatchTrackingFormRef"></AddLeaveStockBatchTrackingForm>
    <GenerateLeaveStockOrderFromNumberForm ref="generateLeaveStockOrderFromNumberFormRef" @refresh="refresh"></GenerateLeaveStockOrderFromNumberForm>
    <GenerateLeaveStockOrderFromRetailOrderForm ref="generateLeaveStockOrderFromRetailOrderFormRef" @refresh="refresh"></GenerateLeaveStockOrderFromRetailOrderForm>
    <GenerateEnterStockOrderForm ref="generateEnterStockOrderFormRef"></GenerateEnterStockOrderForm>
    <ExportDetailForm ref="exportDetailFormRef"></ExportDetailForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
