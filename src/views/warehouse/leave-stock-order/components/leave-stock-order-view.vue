<script lang="tsx" setup>
import { license } from '@/constants/license';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import WarehouseApi from '@/api/warehouse';
import { ActionEnum, BusinessOrderTypeEnum, LeaveStockOrderStatusEnum, QtyTypeEnum, ProductTypeEnum } from '@/enums';
import LeaveStockOrderApi from '@/api/leave-stock-order';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import SupplierApi from '@/api/supplier';
import { $t } from '@/locales';
import GenerateRedLeaveStockOrderForm from './generate-red-leave-stock-order-form.vue';
import ExportSpuUsageDetailsForm from './export-spu-usage-details-form.vue';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
import { DataTableCreateSummary } from 'naive-ui';
import { useEventBus } from '@/utils/event-bus';
import { Columns } from '@/components/table/types/index.js';
defineOptions({ name: 'EndProductLeaveStockOrder' });
useEventBus('leave-stock-order-change', () => {
  refresh();
});
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const props = defineProps({
  businessOrderType: {
    type: String,
    default: null,
  },
  productType: {
    type: String,
    default: null,
  },
});
const initData = () => {
  let data = {
    suppliers: [] as Array<BasicData.SupplierDto>,
    warehouses: [] as BasicData.WarehouseDto[],
    leaveStockOrderStatusDict: enumStore.getItems('LeaveStockOrderStatusEnum'),
    leaveStockBusinessTypeDict: dictionaryStore.getItems('LeaveStockBusinessType'),
    relationTypeDict: enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.LeaveStockBatch || x.value == BusinessOrderTypeEnum.InventoryOrder),
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueValues: [], code: null },
  isLoad: true,
});
const getColumns = () => {
  let columns: Columns<Warehouse.LeaveStockOrderDto> = [];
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
      key: 'number',
      title: '出库单号',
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
      key: 'businessType',
      title: '业务类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return dictionaryStore.getLabel('LeaveStockBusinessType', row.businessType);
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
      fixed: 'left',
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
      fixed: 'left',
      render: row => row.relationNumber,
      // render: row =>
      //   h(
      //     QButton,
      //     {
      //       text: true,
      //       type: 'primary',
      //       onClick: () => businessOrderDetail(row),
      //     },
      //     {
      //       default: () => row.businessOrderNumber,
      //     }
      //   ),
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
      exportRender(row) {
        return row.qty;
      },
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.qty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, row.productType ?? '')}>
            {row.qty}
          </QButton>
        );
      },
    },
    {
      key: 'reversalQty',
      title: '冲销数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.reversalQty;
      },
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.reversalQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, row.productType ?? '', QtyTypeEnum.ReversalQty)}>
            {row.reversalQty}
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
        return $t(`LeaveStockOrderStatusEnum.${row.status}`);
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
      key: 'checkedTime',
      title: '完成时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.checkedTime),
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
        if (
          //(!form.value.relationType || form.value.relationType == BusinessOrderTypeEnum.LeaveStockBatch) &&
          form.value.status == LeaveStockOrderStatusEnum.Finished &&
          (row.qty ?? 0) - (row.reversalQty ?? 0) > 0
        ) {
          buttonGroup.push(
            <QButton type="error" size="tiny" licenses={license.LeaveStockOrder.System_LeaveStockOrder_Reversal} onClick={() => reversal(row.id ?? 0)}>
              冲销
            </QButton>
          );
        }
        return <NSpace>{buttonGroup}</NSpace>;
      },
    }
  );
  // columns.push(
  //   {
  //     key: 'finishedTime',
  //     title: '完成时间',
  //     width: 160,
  //     align: 'center',
  //   },
  //   {
  //     key: 'remark',
  //     title: () => $t('Common.Remark'),
  //     width: 250,
  //     align: 'center',
  //     ellipsis: {
  //       tooltip: true,
  //     },
  //   },
  //   {
  //     key: 'creator',
  //     title: () => $t('Common.Creator'),
  //     width: 100,
  //     align: 'center',
  //   },
  //   {
  //     key: 'creationTime',
  //     title: () => $t('Common.CreationTime'),
  //     width: 160,
  //     align: 'center',
  //   }
  // );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.LeaveStockOrderDto, Warehouse.LeaveStockOrderRequest>({
  api: LeaveStockOrderApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: getColumns(),
  form: {
    uniqueValues: [],
    productType: props.productType,
    number: null,
    relationType: null,
    relationNumber: null,
    businessType: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    finishedOnStart: null,
    finishedOnEnd: null,
    status: LeaveStockOrderStatusEnum.Pending,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '出库单号',
    },
    {
      type: 'Select',
      field: 'relationType',
      label: '关联类型',
      componentProps() {
        return {
          options: state.relationTypeDict,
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
      type: 'Select',
      field: 'businessType',
      label: '业务类型',
      componentProps() {
        return { options: state.leaveStockBusinessTypeDict };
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
    {
      type: 'DatePicker',
      field: ['finishedOnStart', 'finishedOnEnd'],
      label: '扣账时间',
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Warehouse.LeaveStockOrderDto> = pageData => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
    reversalQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.reversalQty ?? 0), 0)
      ),
    },
  };
};
const exportSpuUsageDetailsFormRef = ref();
const skuInfoViewRef = ref();
const cancelFormRef = ref();
const generateEnterStockOrderFormRef = ref();
const generateRedLeaveStockOrderFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
};
const add = () => {
  routerPush({ name: 'warehouse_leave-stock-order-detail', query: { title: '添加出库单', action: ActionEnum.ADD, productType: props.productType } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个出库单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'warehouse_leave-stock-order-detail', query: { title: `出库单详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
// const businessOrderDetail = (row: Warehouse.LeaveStockOrderDto) => {
//   if (row.businessOrderType == BusinessOrderTypeEnum.BulkOrder) {
//     routerPush({ name: 'sales_bulk-order-detail', query: { title: `批量订单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.TransferOrder) {
//     routerPush({ name: 'warehouse_transfer-order-detail', query: { title: `调拨单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.TransferLensOrder) {
//     routerPush({ name: 'warehouse_transfer-lens-order-detail', query: { title: `产品转换单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.InventoryOrder) {
//     routerPush({ name: 'warehouse_inventory-order-detail', query: { title: `库存盘点单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.CustomizedOrder) {
//     routerPush({ name: 'sales_customized-order-detail', query: { title: `订购单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.RetailOrder) {
//     routerPush({ name: 'sales_retail-order-detail', query: { title: `散镜订单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   }
// };
const check = (id?: number) => {
  action(id, (ids: Array<number>) => {
    LeaveStockOrderApi.check(ids).then(() => {
      window.$message?.success('审核成功');
      refresh();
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
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择出库单!');
      return undefined;
    }
  }
  callBack(ids);
};
const showSkuInfoView = (id: number, productType: string, qtyType?: QtyTypeEnum) => {
  LeaveStockOrderApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '出库单列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportDetailExcel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    LeaveStockOrderApi.exportDetail(ids);
  });
};
const showGenerateEnterStockOrderForm = (id?: number | null) => {
  action(id, async (ids: Array<number>) => {
    const leaveStockorders = JSON.parse(JSON.stringify(data.value?.filter(x => ids.indexOf(x.id ?? 0) != -1)));
    generateEnterStockOrderFormRef.value.openDialog(leaveStockorders);
  });
};
const showExportSpuUsageDetailsForm = () => {
  exportSpuUsageDetailsFormRef.value.openDialog(props.productType);
};
const reversal = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个出库单!');
      return;
    }
    generateRedLeaveStockOrderFormRef.value.openDialog(props.productType, ids[0]);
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
        <n-tab v-for="item in state.leaveStockOrderStatusDict" :tab="$t(`LeaveStockOrderStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table
      :row-key="rowKey"
      :data="data"
      :columns="tableColumns"
      :pagination="pagination"
      v-model:checked-row-keys="form.uniqueValues"
      :search-form-props="searchFormProps"
      :summary="summaryColumns"
    >
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.LeaveStockOrder.System_LeaveStockOrder_Add" @click="add">
          {{ $t('common.add') }}
        </q-button>
        <q-button
          v-if="form.status == LeaveStockOrderStatusEnum.Pending"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.LeaveStockOrder.System_LeaveStockOrder_Modify"
          @click="detail()"
        >
          {{ $t('common.modify') }}
        </q-button>
        <!-- <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.LeaveStockOrder.System_LeaveStockOrder_BatchModifyCreationTime" @click="batchModifyCreationTime()">
          批量更新创建时间
        </q-button> -->
        <n-popconfirm v-if="form.status == LeaveStockOrderStatusEnum.Pending" @positive-click="check()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.LeaveStockOrder.System_LeaveStockOrder_Check">{{ $t('common.audit') }}</q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
        <!-- <n-popconfirm v-if="form.status == LeaveStockOrderStatusEnum.Checked" @positive-click="unCheck()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-dismiss-24-regular" :licenses="license.System_LeaveStockOrder_UnCheck">{{ $t('common.unAudit') }}</q-button>
          </template>
          {{ $t('common.confirmUnAudit') }}
        </n-popconfirm> -->
        <!-- <q-button
          v-if="form.status == LeaveStockOrderStatusEnum.Checked"
          type="error"
          icon="fluent-mail-inbox-dismiss-24-regular"
          :licenses="license.LeaveStockOrder.System_LeaveStockOrder_UnCheck"
          @click="unCheck()"
        >
          {{ $t('common.unAudit') }}
        </q-button> -->
        <q-button
          v-if="form.status == LeaveStockOrderStatusEnum.Pending"
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.LeaveStockOrder.System_LeaveStockOrder_Cancel"
          @click="cancel()"
        >
          {{ $t('common.cancel') }}
        </q-button>
        <!--
        <q-button
          v-if="form.businessOrderType != BusinessOrderTypeEnum.RetailOrder && props.productType == ProductTypeEnum.EndProduct"
          type="success"
          icon="fluent-barcode-scanner-24-regular"
          :licenses="license.LeaveStockOrder.System_LeaveStockOrder_SupplierBarCodeLeaveStock"
          @click="showScanSupplierBarCodeLeaveStock"
        >
          来货条码出库
        </q-button>
        -->
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()" v-if="props.productType == ProductTypeEnum.EndProduct">导出明细</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="showExportSpuUsageDetailsForm">导出产品用量明细</q-button>
        <!-- <q-button
          v-if="form.businessOrderType != BusinessOrderTypeEnum.RetailOrder && form.status == LeaveStockOrderStatusEnum.Pending"
          type="success"
          icon="fluent-quiz-new-48-regular"
          @click="showGenerateEnterStockOrderForm()"
        >
          生成入库单
        </q-button> -->
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.LeaveStockOrder.System_LeaveStockOrder_Cancel" :audit-action="LeaveStockOrderApi.cancel" @refresh="refresh"></AuditActionForm>
    <GenerateRedLeaveStockOrderForm ref="generateRedLeaveStockOrderFormRef" @refresh="refresh"></GenerateRedLeaveStockOrderForm>
    <ExportSpuUsageDetailsForm ref="exportSpuUsageDetailsFormRef"></ExportSpuUsageDetailsForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
