<script lang="tsx" setup>
import { license } from '@/constants/license';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import WarehouseApi from '@/api/warehouse';
import { ActionEnum, BusinessOrderTypeEnum, EnterStockOrderStatusEnum, ProductTypeEnum, QtyTypeEnum } from '@/enums';
import EnterStockOrderApi from '@/api/enter-stock-order';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import SupplierApi from '@/api/supplier';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx.js';
import GenerateRedEnterStockOrderForm from './generate-red-enter-stock-order-form.vue';
import { useEventBus } from '@/utils/event-bus';
import { DataTableCreateSummary } from 'naive-ui';
defineOptions({ name: 'EnterStockOrder' });
useEventBus('enter-stock-order-change', () => {
  refresh();
});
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
    suppliers: [] as Array<BasicData.SupplierDto>,
    enterStockOrderStatusDict: enumStore.getItems('EnterStockOrderStatusEnum'),
    enterStockBusinessTypeDict: dictionaryStore.getItems('EnterStockBusinessType'),
    relationTypeDict: enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.PurchaseOrder || x.value == BusinessOrderTypeEnum.InventoryOrder),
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
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.EnterStockOrderDto, Warehouse.EnterStockOrderRequest>({
  api: EnterStockOrderApi.query,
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
      key: 'number',
      title: '入库单号',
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
        return dictionaryStore.getLabel('EnterStockBusinessType', row.businessType);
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
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0)}>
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
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.ReversalQty)}>
            {row.reversalQty}
          </QButton>
        );
      },
    },
    // {
    //   key: 'originalQty',
    //   title: '原入库数量',
    //   width: 100,
    //   align: 'center',
    //   render: row => {
    //     return h(
    //       QButton,
    //       {
    //         text: true,
    //         type: 'primary',
    //         onClick: () => showSkuInfoView(row.id ?? 0, QtyTypeEnum.OriginalQty),
    //       },
    //       {
    //         default: () => row.originalQty,
    //       }
    //     );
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
        return $t(`EnterStockOrderStatusEnum.${row.status}`);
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
        if (
          (!form.value.relationType || form.value.relationType == BusinessOrderTypeEnum.PurchaseOrder) &&
          form.value.status == EnterStockOrderStatusEnum.Finished &&
          (row.qty ?? 0) - (row.reversalQty ?? 0) > 0
        ) {
          buttonGroup.push(
            <QButton type="error" size="tiny" licenses={license.EnterStockOrder.System_EnterStockOrder_Reversal} onClick={() => reversal(row.id ?? 0)}>
              冲销
            </QButton>
          );
        }
        return <NSpace>{buttonGroup}</NSpace>;
      },
    },
  ],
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
    status: EnterStockOrderStatusEnum.Pending,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '入库单号',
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
        return { options: state.enterStockBusinessTypeDict };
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
const summaryColumns: DataTableCreateSummary<Warehouse.EnterStockOrderDto> = pageData => {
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
const skuInfoViewRef = ref();
const cancelFormRef = ref();
const unCheckFormRef = ref();
const generateRedEnterStockOrderFormRef = ref();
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
  routerPush({ name: 'warehouse_enter-stock-order-detail', query: { title: '添加入库单', action: ActionEnum.ADD, productType: props.productType } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个入库单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'warehouse_enter-stock-order-detail', query: { title: `入库单详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
// const businessOrderDetail = (row: Warehouse.EnterStockOrderDto) => {
//   if (row.businessOrderType == BusinessOrderTypeEnum.PurchaseOrder) {
//     routerPush({ name: 'warehouse_purchase-order-detail', query: { title: `采购单详情${row.businessOrderNumber}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.TransferOrder) {
//     routerPush({ name: 'warehouse_transfer-order-detail', query: { title: `调拨单详情${row.businessOrderNumber}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.TransferLensOrder) {
//     routerPush({ name: 'warehouse_transfer-lens-order-detail', query: { title: `镜种转换单详情${row.businessOrderNumber}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.InventoryOrder) {
//     routerPush({ name: 'warehouse_inventory-order-detail', query: { title: `库存盘点单详情${row.businessOrderNumber}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   }
// };
const check = (id?: number) => {
  action(id, (ids: Array<number>) => {
    EnterStockOrderApi.check(ids).then(() => {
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
      window.$message?.error('请选择入库单!');
      return undefined;
    }
  }
  callBack(ids);
};
const showSkuInfoView = (id: number, qtyType?: QtyTypeEnum) => {
  EnterStockOrderApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '入库单列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};

const exportDetailExcel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    EnterStockOrderApi.exportDetail(ids);
  });
};
const reversal = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个入库单!');
      return;
    }
    generateRedEnterStockOrderFormRef.value.openDialog(props.productType, ids[0]);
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
        <n-tab v-for="item in state.enterStockOrderStatusDict" :tab="$t(`EnterStockOrderStatusEnum.${item.value}`)" :name="item.value" />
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
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.EnterStockOrder.System_EnterStockOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button
          v-if="form.status === EnterStockOrderStatusEnum.Pending"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.EnterStockOrder.System_EnterStockOrder_Modify"
          @click="detail()"
        >
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm v-if="form.status === EnterStockOrderStatusEnum.Pending" @positive-click="check()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.EnterStockOrder.System_EnterStockOrder_Check">{{ $t('common.audit') }}</q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
        <!-- <n-popconfirm v-if="form.status == EnterStockOrderStatusEnum.Checked" @positive-click="unCheck()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-dismiss-24-regular" :licenses="license.System_EnterStockOrder_UnCheck">{{ $t('common.unAudit') }}</q-button>
          </template>
          {{ $t('common.confirmUnAudit') }}
        </n-popconfirm> -->
        <!-- <q-button
          v-if="form.status == EnterStockOrderStatusEnum.Checked"
          type="error"
          icon="fluent-mail-inbox-dismiss-24-regular"
          :licenses="license.EnterStockOrder.System_EnterStockOrder_UnCheck"
          @click="unCheck()"
        >
          {{ $t('common.unAudit') }}
        </q-button> -->
        <q-button
          v-if="form.status === EnterStockOrderStatusEnum.Pending"
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.EnterStockOrder.System_EnterStockOrder_Cancel"
          @click="cancel()"
        >
          {{ $t('common.cancel') }}
        </q-button>
        <!-- <q-button
          v-if="props.productType == ProductTypeEnum.EndProduct"
          type="success"
          icon="fluent-barcode-scanner-24-regular"
          :licenses="license.EnterStockOrder.System_EnterStockOrder_SupplierBarCodeEnterStock"
          @click="showScanSupplierBarCodeEnterStock"
        >
          来货条码入库
        </q-button> -->
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button v-if="props.productType === ProductTypeEnum.EndProduct" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()">导出明细</q-button>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.EnterStockOrder.System_EnterStockOrder_Cancel" :audit-action="EnterStockOrderApi.cancel" @refresh="refresh"></AuditActionForm>
    <GenerateRedEnterStockOrderForm ref="generateRedEnterStockOrderFormRef" @refresh="refresh"></GenerateRedEnterStockOrderForm>
    <!-- <AuditActionForm
      ref="unCheckFormRef"
      title="弃审"
      :licenses="license.EnterStockOrder.System_EnterStockOrder_UnCheck"
      :audit-action="EnterStockOrderApi.unCheck"
      @refresh="refresh"
    ></AuditActionForm> -->
  </q-view>
</template>

<style scoped lang="scss"></style>
