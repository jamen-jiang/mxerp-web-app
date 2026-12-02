<script lang="tsx" setup>
import PurchaseRequisitionOrderApi from '@/api/purchase-requisition-order';
import WarehouseApi from '@/api/warehouse';
import { NInputNumber } from 'naive-ui';
import { $t } from '@/locales';
import { useAttributeStore } from '@/store/modules';
defineOptions({ name: 'GeneratPurchaseBatchForm' });
const attributeStore = useAttributeStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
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
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = async (model: PurchaseRequisition.PurchaseRequisitionOrderResponse) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '生成采购批次';
  state.purchaseRequisitionOrder = model;
  state.form.purchaseRequisitionOrderId = model.id;
  state.form.skuInfos = JSON.parse(JSON.stringify(model.purchaseRequisitionOrderItems));
  state.form.skuInfos.forEach(item => {
    //item.qty = (model.oweQty ?? 0) - (model.pendingLeaveStockQty ?? 0) - (model.pendingPurchaseQty ?? 0) - (model.purchaseQty ?? 0);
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
    // {
    //   key: 'spuAttributes',
    //   title: '产品属性',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     let content: Array<string> = [];
    //     attributeStore.attributes
    //       .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == ProductTypeEnum.Accessory)
    //       .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    //       .forEach(item => {
    //         let value = row.spuAttributes ? (row.spuAttributes[item.code!] ?? '') : '';
    //         if (value && value instanceof Array) {
    //           value = value.join(',');
    //         }
    //         content.push(`${item.name}: ${value}`);
    //       });
    //     return content.join('  ');
    //   },
    // },
    {
      key: 'qty',
      title: '数量',
      width: 150,
      align: 'center',
      fixed: 'right',
      render(row) {
        return h(
          NInputNumber,
          {
            value: row.qty,
            precision: 2,
            showButton: false,
            onUpdateValue(v) {
              qtyChange(row, v);
            },
          },
          {
            suffix: () => row.unit,
          }
        );
      },
    },
    {
      key: 'warehouseId',
      title: '仓库',
      width: 200,
      align: 'center',
      fixed: 'right',
      render(row) {
        return (
          <QSelect
            value={row.warehouseId}
            options={state.warehouses}
            valueField="id"
            labelField="code"
            renderLabel={(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`}
            onUpdateValue={v => {
              warehouseChange(row, v);
            }}
          ></QSelect>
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
  await PurchaseRequisitionOrderApi.generatePurchaseBatch(state.form);
  window.$message?.success('生成采购批次成功!');
  emits('refresh');
  closeDialog();
};
const warehouseChange = async (row: Base.SkuInfoResponse, v?: number | null) => {
  let skuInfo = state.form.skuInfos.find(x => x.skuId == row.skuId);
  if (skuInfo) {
    skuInfo.warehouseId = v;
  }
};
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
};
watch(
  () => state.form.skuInfos,
  newValue => {
    let skuInfos = newValue;
    skuInfos?.forEach(skuInfo => {
      let currentSkuInfo = state.purchaseRequisitionOrder.purchaseRequisitionOrderItems.find(x => x.skuId == skuInfo.skuId);
      let residueQty = (currentSkuInfo?.oweQty ?? 0) - (currentSkuInfo?.pendingLeaveStockQty ?? 0) - (currentSkuInfo?.pendingPurchaseQty ?? 0) - (currentSkuInfo?.purchaseQty ?? 0);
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
