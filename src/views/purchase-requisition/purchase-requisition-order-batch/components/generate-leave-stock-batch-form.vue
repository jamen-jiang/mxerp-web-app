<script lang="tsx" setup>
import PurchaseRequisitionOrderApi from '@/api/purchase-requisition-order';
import WarehouseApi from '@/api/warehouse';
import { ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import StockApi from '@/api/stock';
import { useAttributeStore } from '@/store/modules';
defineOptions({ name: 'GeneratLeaveStockBatchForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const attributeStore = useAttributeStore();
const initData = () => {
  let data = {
    form: {} as PurchaseRequisition.GenerateBatch,
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 500,
    },
    warehouses: [] as Array<BasicData.WarehouseResponse>,
    purchaseRequisitionOrder: {} as PurchaseRequisition.PurchaseRequisitionOrderResponse,
    stocks: [] as Array<Warehouse.StockResponse>,
    warehouseId: 15,
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = async (model: PurchaseRequisition.PurchaseRequisitionOrderResponse) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '生成出库批次';
  state.purchaseRequisitionOrder = model;
  state.form.purchaseRequisitionOrderId = model.id;
  state.form.skuInfos = JSON.parse(JSON.stringify(model.purchaseRequisitionOrderItems));
  state.form.skuInfos.forEach(item => {
    item.qty = (model.oweQty ?? 0) - (model.pendingLeaveStockQty ?? 0);
    item.warehouseId = state.warehouseId;
  });
  await init();
};
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Base.SkuInfoResponse, Base.PageRequest>({
  rowKey: row => `${row.skuId}`,
  tableColumns: [
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCode,
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuName,
    },
    {
      key: 'warehouseId',
      title: '仓库',
      width: 150,
      align: 'center',
      fixed: 'right',
      render(row) {
        return (
          <QSelect
            disabled
            value={row.warehouseId}
            options={state.warehouses}
            valueField="id"
            labelField="code"
            renderLabel={(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`}
            //onUpdateValue={v => warehouseChange(row, v)}
          ></QSelect>
        );
      },
    },
    {
      key: 'stock',
      title: '库存',
      width: 100,
      align: 'center',
      fixed: 'right',
      render(row) {
        return state.stocks.find(x => x.skuId == row.skuId && x.warehouseId == row.warehouseId)?.actualQty ?? 0;
      },
    },
    {
      key: 'qty',
      title: '数量',
      width: 150,
      align: 'center',
      fixed: 'right',
      render(row) {
        return (
          <NInputNumber value={row.qty} precision={2} showButton={false} onUpdateValue={v => qtyChange(row, v)}>
            {{
              suffix: () => row.unit,
            }}
          </NInputNumber>
        );
      },
    },
  ],
});
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  closeDialog();
  PurchaseRequisitionOrderApi.generateLeaveStockBatch(state.form).then(() => {
    emits('refresh');
  });
};
// const warehouseChange = async (row: Base.SkuInfoResponse, v?: number | null) => {
//   let skuInfo = state.form.skuInfos.find(x => x.skuId == row.skuId);
//   if (skuInfo) {
//     skuInfo.warehouseId = v;
//     await StockApi.detail(ProductTypeEnum.Accessory, row.skuId ?? 0, v ?? 0).then(res => {
//       if (!state.stocks.findIndex(x => x.skuId == skuInfo.skuId && x.warehouseId == skuInfo.warehouseId)) {
//         state.stocks.push(res.data);
//       }
//     });
//   }
// };
const qtyChange = (row: Base.SkuInfoResponse, v?: number | null) => {
  let skuInfo = state.form.skuInfos.find(x => x.skuId == row.skuId);
  if (skuInfo) {
    skuInfo.qty = v;
  }
};
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  for (let item of state.purchaseRequisitionOrder.purchaseRequisitionOrderItems ?? []) {
    await StockApi.detail(ProductTypeEnum.Accessory, item.skuId ?? 0, state.warehouseId).then(res => {
      if (!state.stocks.findIndex(x => x.skuId == item.skuId && x.warehouseId == state.warehouseId)) {
        state.stocks.push(res.data);
      }
    });
  }
};
watch(
  () => state.form.skuInfos,
  newValue => {
    let skuInfos = newValue;
    skuInfos?.forEach(skuInfo => {
      let currentSkuInfo = state.purchaseRequisitionOrder.purchaseRequisitionOrderItems.find(x => x.skuId == skuInfo.skuId);
      let residueQty = (currentSkuInfo?.oweQty ?? 0) - (currentSkuInfo?.pendingLeaveStockQty ?? 0) - (currentSkuInfo?.pendingPurchaseQty ?? 0);
      var assignQty = residueQty - (skuInfo.qty ?? 0);
      if (assignQty < 0) {
        skuInfo.qty = residueQty;
      }
    });
  },
  { deep: true }
);
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>
<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">生成</q-button>
        </template>
        是否生成?
      </n-popconfirm>
    </template>
    <q-table :data="state.form.skuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues"></q-table>
  </q-modal>
</template>

<style scoped lang="scss"></style>
