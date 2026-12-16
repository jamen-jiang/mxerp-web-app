<script lang="tsx" setup>
import BasicApi from '@/api/basic';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import InventoryOrderApi from '@/api/inventory-order';
import WarehouseApi from '@/api/warehouse';
import { license } from '@/constants/license';
import { ActionEnum, InventoryOrderStatusEnum, ProductTypeEnum, QtyTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useEnumStore } from '@/store/modules';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import SupplierApi from '@/api/supplier';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
import { DataTableCreateSummary } from 'naive-ui';
defineOptions({ name: 'InventoryOrder' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    warehouses: [] as BasicData.WarehouseDto[],
    suppliers: [] as Array<BasicData.SupplierDto>,
    inventoryOrderStatusDict: enumStore.getItems('InventoryOrderStatusEnum'),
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
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.InventoryOrderDto, Warehouse.InventoryOrderRequest>({
  api: InventoryOrderApi.query,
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
      title: '盘点单号',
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
      title: '盘点数量',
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
      key: 'profitQty',
      title: '盘盈数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.profitQty;
      },
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.profitQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.ProfitQty)}>
            {row.profitQty}
          </QButton>
        );
      },
    },
    {
      key: 'lossQty',
      title: '盘亏数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.lossQty;
      },
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.lossQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.LossQty)}>
            {row.lossQty}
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
        return $t(`InventoryOrderStatusEnum.${row.status}`);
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
  ],
  form: {
    uniqueValues: [],
    productType: props.productType,
    number: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    status: '',
    spuId: null,
    supplierId: null,
    warehouseId: null,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '盘点单号',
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
const summaryColumns: DataTableCreateSummary<Warehouse.InventoryOrderDto> = pageData => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
    profitQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.profitQty ?? 0), 0)
      ),
    },
    lossQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.lossQty ?? 0), 0)
      ),
    },
  };
};
const skuInfoViewRef = ref();
const cancelFormRef = ref();
const unCheckFormRef = ref();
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
  routerPush({ name: 'warehouse_inventory-order-detail', query: { title: '添加盘点单', action: ActionEnum.ADD, productType: props.productType } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个盘点单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'warehouse_inventory-order-detail', query: { id: row?.id, title: `盘点单${row?.number}`, action: ActionEnum.DETAIL } });
  });
};
const check = (id?: number) => {
  action(id, (ids: Array<number>) => {
    InventoryOrderApi.check(ids).then(() => {
      //window.$message?.success('审核成功');
      refresh();
    });
  });
};
const unCheck = (id?: number) => {
  action(id, (ids: Array<number>) => {
    unCheckFormRef.value.openDialog(ids);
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
      window.$message?.error('请选择盘点单!');
      return undefined;
    }
  }
  callBack(ids);
};
const showSkuInfoView = (id: number, qtyType?: QtyTypeEnum) => {
  InventoryOrderApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '盘点单列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.status" has-default @update:value="refresh">
        <n-tab v-for="item in state.inventoryOrderStatusDict" :tab="$t(`InventoryOrderStatusEnum.${item.value}`)" :name="item.value" />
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
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.InventoryOrder.System_InventoryOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button
          v-if="form.status == InventoryOrderStatusEnum.Pending"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.InventoryOrder.System_InventoryOrder_Modify"
          @click="detail()"
        >
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm v-if="form.status == InventoryOrderStatusEnum.Pending" @positive-click="check()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.InventoryOrder.System_InventoryOrder_Check">{{ $t('common.audit') }}</q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
        <!-- <q-button
          v-if="form.status == InventoryOrderStatusEnum.Checked"
          type="error"
          icon="fluent-mail-inbox-dismiss-24-regular"
          :licenses="license.InventoryOrder.System_InventoryOrder_UnCheck"
          @click="unCheck()"
        >
          {{ $t('common.unAudit') }}
        </q-button> -->
        <q-button
          v-if="form.status == InventoryOrderStatusEnum.Pending"
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.InventoryOrder.System_InventoryOrder_Cancel"
          @click="cancel()"
        >
          {{ $t('common.cancel') }}
        </q-button>
        <!--
 <n-popconfirm title="是否完成选中的盘点单?" width="210" placement="top" @confirm="finish()">
        <template #reference>
          <q-button type="danger" icon="fluent-lock-multiple-24-regular" :licenses="license.SYS_INVENTORYORDER_FINISH" v-if="state.request.query.status == InventoryOrderStatusEnum.Checked">
            完成
          </q-button>
        </template>
      </n-popconfirm>
-->
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.InventoryOrder.System_InventoryOrder_Cancel" :audit-action="InventoryOrderApi.cancel" @refresh="refresh"></AuditActionForm>
    <!-- <AuditActionForm ref="unCheckFormRef" title="弃审" :licenses="license.InventoryOrder.System_InventoryOrder_UnCheck" :audit-action="InventoryOrderApi.unCheck" @refresh="refresh"></AuditActionForm> -->
  </q-view>
</template>

<style scoped lang="scss"></style>
