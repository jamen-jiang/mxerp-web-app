<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group.js';
import PurchaseBatchApi from '@/api/purchase-batch';
import SalesSpuApi from '@/api/sales-spu.js';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import { license } from '@/constants/license';
import { ActionEnum, ProductTypeEnum, PurchaseBatchStatusEnum, QtyTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { useEventBus } from '@/utils/event-bus.js';
import { exportXlsx } from '@/utils/xlsx.js';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import { DataTableCreateSummary } from 'naive-ui';
import ExportDetailForm from './export-detail-form.vue';
import ExportDetailSummaryForm from './export-detail-summary-form.vue';
import GenerateLeaveStockBatchForm from './generate-leave-stock-batch-form.vue';
import GeneratePurchaseOrderForm from './generate-purchase-order-form.vue';
useEventBus('purchase-batch-generate-purchase-order', () => refresh());
defineOptions({ name: 'PurchaseBatch' });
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
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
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
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Purchase.PurchaseBatchDto, Purchase.PurchaseBatchRequest>({
  api: PurchaseBatchApi.query,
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
      key: 'purchaseOrderNumber',
      title: '采购单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.purchaseOrderNumber;
      },
      vif: () => props.productType != ProductTypeEnum.Accessory,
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
      key: 'relationCustomerOrderNumber',
      title: '关联客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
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
      key: 'salesSpuCode',
      title: '销售产品代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCode,
      vif: () => props.productType != ProductTypeEnum.Accessory,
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
      vif: () => props.productType != ProductTypeEnum.Accessory,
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
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'skuItems',
      title: '产品列表',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.skuItems;
      },
    },
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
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
      key: 'purchaseQty',
      title: '已采购数量',
      width: 100,
      align: 'center',
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.purchaseQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.PurchaseQty)}>
            {row.purchaseQty}
          </QButton>
        );
      },
    },
    {
      key: 'leaveStockQty',
      title: '已出货数量',
      width: 100,
      align: 'center',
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
      key: 'pendingLeaveStockQty',
      title: '待出货数量',
      width: 100,
      align: 'center',
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.pendingLeaveStockQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.PendingLeaveStockQty)}>
            {row.pendingLeaveStockQty}
          </QButton>
        );
      },
    },
    {
      key: 'canLeaveStockQty',
      title: '可出货数量',
      width: 100,
      align: 'center',
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.canLeaveStockQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.CanLeaveStockQty)}>
            {row.canLeaveStockQty}
          </QButton>
        );
      },
    },
    {
      key: 'oweQty',
      title: '欠数',
      width: 100,
      align: 'center',
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.oweQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.OweQty)}>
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
      key: 'operate',
      title: () => $t('common.action'),
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'right',
      render: row => {
        const buttonGroup = [];
        if (form.value.status == PurchaseBatchStatusEnum.Finished && (row.oweQty || 0) - (row.pendingLeaveStockQty || 0) > 0) {
          buttonGroup.push(
            <QButton type="success" size="tiny" licenses={license.PurchaseBatch.System_PurchaseBatch_GenerateLeaveStockBatch} onClick={() => showGenerateLeaveStockBatchForm(row)}>
              生成出库批次
            </QButton>
          );
        }
        return <NSpace>{buttonGroup}</NSpace>;
      },
    },
  ],
  form: {
    uniqueKeys: [],
    productType: props.productType,
    number: null,
    purchaseOrderNumber: null,
    relationId: null,
    relationItemId: null,
    relationNumber: null,
    relationCustomerOrderNumber: null,
    relationCustomerPONumber: null,
    relationOrderRef: null,
    relationType: null,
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
      label: '操作人',
    },
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '创建时间',
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Purchase.PurchaseBatchDto> = pageData => {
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
    pendingLeaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.pendingLeaveStockQty ?? 0), 0)
      ),
    },
    canLeaveStockQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.canLeaveStockQty ?? 0), 0)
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
const generateLeaveStockBatchFormRef = ref();
const skuInfoViewRef = ref();
const checkFormRef = ref();
const unCheckFormRef = ref();
const cancelFormRef = ref();
const exportDetailFormRef = ref();
const exportDetailSummaryFormRef = ref();
/** 加载基础数据,字典等 */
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
const add = () => {
  routerPush({ name: 'purchase_purchase-batch-detail', query: { title: '添加采购批次', action: ActionEnum.ADD, productType: props.productType } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个采购批次!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'purchase_purchase-batch-detail', query: { title: `采购批次详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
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
const check = (id?: number) => {
  action(id, (ids: Array<number>) => {
    checkFormRef.value.openDialog(ids);
  });
};
const unCheck = (id?: number) => {
  action(id, (ids: Array<number>) => {
    unCheckFormRef.value.openDialog(ids);
  });
};
const automaticGenerateLeaveStockBatch = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    await PurchaseBatchApi.automaticGenerateLeaveStockBatch(ids).then(() => {
      window.$message?.success('生成成功!');
    });
  });
};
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
      window.$message?.error('请选择采购批次!');
      return undefined;
    }
  }
  callBack(ids);
};
const showGeneratePurchaseOrderForm = (id?: number) => {
  action(id, (ids: Array<number>) => {
    //generatePurchaseOrderFormRef.value.openDialog(props.productType, ids);
    routerPush({ name: 'purchase_purchase-batch-generate-purchase-order', query: { productType: props.productType, ids: ids } });
  });
};
const showGenerateLeaveStockBatchForm = (row: Purchase.PurchaseBatchDto) => {
  generateLeaveStockBatchFormRef.value.openDialog(row.id);
};
const showSkuInfoView = (id: number, qtyType?: QtyTypeEnum) => {
  PurchaseBatchApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '采购批次列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const exportDetailExcel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    exportDetailFormRef.value.openDialog(ids);
  });
};
const exportDetailSummaryExcel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    exportDetailSummaryFormRef.value.openDialog(ids);
  });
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
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.PurchaseBatch.System_PurchaseBatch_Add" @click="add" v-if="productType != ProductTypeEnum.Accessory">
          {{ $t('common.add') }}
        </q-button>
        <q-button
          v-if="form.status == PurchaseBatchStatusEnum.Pending && productType != ProductTypeEnum.Accessory"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.PurchaseBatch.System_PurchaseBatch_Modify"
          @click="detail()"
        >
          {{ $t('common.modify') }}
        </q-button>
        <q-button
          v-if="form.status == PurchaseBatchStatusEnum.Pending && productType != ProductTypeEnum.Accessory"
          type="error"
          icon="fluent-mail-inbox-checkmark-24-regular"
          :licenses="license.PurchaseBatch.System_PurchaseBatch_Cancel"
          @click="check()"
        >
          {{ $t('common.audit') }}
        </q-button>
        <q-button
          v-if="form.status == PurchaseBatchStatusEnum.Finished && productType != ProductTypeEnum.Accessory"
          type="error"
          icon="fluent-mail-inbox-checkmark-24-regular"
          :licenses="license.PurchaseBatch.System_PurchaseBatch_Cancel"
          @click="unCheck()"
        >
          {{ $t('common.unAudit') }}
        </q-button>
        <q-button
          v-if="form.status == PurchaseBatchStatusEnum.Pending"
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.PurchaseBatch.System_PurchaseBatch_Cancel"
          @click="cancel()"
        >
          {{ $t('common.cancel') }}
        </q-button>
        <n-popconfirm v-if="form.status == PurchaseBatchStatusEnum.Finished && productType != ProductTypeEnum.Accessory" @positive-click="automaticGenerateLeaveStockBatch()">
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseBatch.System_PurchaseBatch_AutomaticGenerateLeaveStockBatch">自动生成出库批次</q-button>
          </template>
          是否自动生成出库批次?
        </n-popconfirm>
        <q-button
          v-if="(form.status == PurchaseBatchStatusEnum.Pending || form.status == PurchaseBatchStatusEnum.PartialPurchased) && productType == ProductTypeEnum.Accessory"
          type="success"
          icon="fluent-mail-inbox-checkmark-24-regular"
          @click="showGeneratePurchaseOrderForm()"
          :licenses="license.PurchaseBatch.System_PurchaseBatch_GeneratePurchaseOrder"
        >
          生成采购单
        </q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button v-if="props.productType != ProductTypeEnum.Accessory" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()">导出明细</q-button>
        <q-button v-if="props.productType != ProductTypeEnum.Accessory" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailSummaryExcel()">导出明细汇总</q-button>
      </template>
    </q-table>
    <GenerateLeaveStockBatchForm ref="generateLeaveStockBatchFormRef" @refresh="refresh"></GenerateLeaveStockBatchForm>
    <GeneratePurchaseOrderForm ref="generatePurchaseOrderFormRef" @refresh="refresh"></GeneratePurchaseOrderForm>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <AuditActionForm ref="checkFormRef" title="审核" :licenses="license.PurchaseBatch.System_PurchaseBatch_Cancel" :audit-action="PurchaseBatchApi.check" @refresh="refresh"></AuditActionForm>
    <AuditActionForm ref="unCheckFormRef" title="弃审" :licenses="license.PurchaseBatch.System_PurchaseBatch_Cancel" :audit-action="PurchaseBatchApi.unCheck" @refresh="refresh"></AuditActionForm>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.PurchaseBatch.System_PurchaseBatch_Cancel" :audit-action="PurchaseBatchApi.cancel" @refresh="refresh"></AuditActionForm>
    <ExportDetailForm ref="exportDetailFormRef"></ExportDetailForm>
    <ExportDetailSummaryForm ref="exportDetailSummaryFormRef"></ExportDetailSummaryForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
