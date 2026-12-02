<script lang="tsx" setup>
import PurchaseRequisitionOrderApi from '@/api/purchase-requisition-order';
import StockApi from '@/api/stock';
import { ProductTypeEnum, PurchaseRequisitionOrderStatusEnum } from '@/enums';
import { $t } from '@/locales';
import { useDictionaryStore } from '@/store/modules';
import { emitter } from '@/utils/event-bus';
import { useRoute } from 'vue-router';
import { NInputNumber } from 'naive-ui';
defineOptions({ name: 'BulkOrderItemPlan' });
const route = useRoute();
const dictionaryStore = useDictionaryStore();
// 定义子组件向父组件传值/事件
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 1000,
      height: 650,
    },
    key: 0,
    purchaseRequisitionOrderId: route.query.purchaseRequisitionOrderId as unknown as number,
    purchaseRequisitionOrder: {} as PurchaseRequisition.PurchaseRequisitionOrderResponse,
    plan: {} as Plan.PlanResponse,
    form: { leaveStockPlanSkuInfos: [], purchasePlanSkuInfos: [] } as PurchaseRequisition.AssignPurchaseRequisitionOrder,
    warehouses: [] as Array<BasicData.WarehouseResponse>,
    salesSpu: {} as BasicData.SalesSpuResponse,
    skus: [] as Array<Base.BasicSkuResponse>,
    warehouseId: 15,
    stocks: [] as Array<Warehouse.StockResponse>,
  };
  return data;
};
const state = reactive(initData());
const leaveStockPlanTable = reactive(
  useTable<Base.SkuInfoResponse, Base.PageRequest>({
    rowKey: row => `${row.skuId}`,
    tableColumns: [
      {
        key: 'key',
        title: () => $t('common.index'),
        align: 'center',
        width: 60,
        render: (_, index) => {
          return `${index + 1}`;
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
          if (state.purchaseRequisitionOrder.status != PurchaseRequisitionOrderStatusEnum.PendingPurchaseCheck) {
            return row.qty;
          }
          return (
            <NInputNumber
              value={row.qty}
              precision={2}
              showButton={false}
              onUpdateValue={v => {
                qtyChange(row, v);
              }}
            >
              {' '}
              {{ suffix: () => row.unit }}
            </NInputNumber>
          );
        },
      },
    ],
  })
);
const purchasePlanTable = reactive(
  useTable<Base.SkuInfoResponse, Base.PageRequest>({
    rowKey: row => `${row.skuId}`,
    tableColumns: [
      {
        key: 'key',
        title: () => $t('common.index'),
        align: 'center',
        width: 60,
        render: (_, index) => {
          return `${index + 1}`;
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
          if (state.purchaseRequisitionOrder.status != PurchaseRequisitionOrderStatusEnum.PendingPurchaseCheck) {
            return row.qty;
          }
          return (
            <NInputNumber
              value={row.qty}
              precision={2}
              showButton={false}
              onUpdateValue={v => {
                qtyChange(row, v);
              }}
            >
              {' '}
              {{ suffix: () => row.unit }}
            </NInputNumber>
          );
        },
      },
    ],
  })
);
const qtyChange = (row: Base.SkuInfoResponse, v?: number | null) => {
  let skuInfo = state.form.leaveStockPlanSkuInfos.find(x => x.skuId == row.skuId);
  if (skuInfo) {
    skuInfo.qty = v;
  }
};
/** 加载基础数据,字典等 */
const init = async () => {
  for (let item of state.purchaseRequisitionOrder.purchaseRequisitionOrderItems ?? []) {
    await StockApi.detail(ProductTypeEnum.Accessory, item.skuId ?? 0, state.warehouseId).then(res => {
      if (!state.stocks.findIndex(x => x.skuId == item.skuId && x.warehouseId == state.warehouseId)) {
        state.stocks.push(res.data);
      }
    });
  }
};
const detail = async () => {
  await PurchaseRequisitionOrderApi.detail(state.purchaseRequisitionOrderId).then(res => {
    state.purchaseRequisitionOrder = res.data;
    state.form.purchaseRequisitionOrderId = state.purchaseRequisitionOrder.id;
  });
  await PurchaseRequisitionOrderApi.getPlan(state.purchaseRequisitionOrderId).then(res => {
    state.plan = res.data;
  });
};
const initLeaveStockPlanSkuInfos = () => {
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let item of state.purchaseRequisitionOrder.purchaseRequisitionOrderItems ?? []) {
    let qty = state.plan.leaveStockPlan?.skuInfos.find(x => x.skuId == item.skuId && x.warehouseId == state.warehouseId)?.qty;
    let skuInfo: Base.SkuInfoResponse = {
      skuId: item.skuId,
      spuId: item.spuId,
      spuCode: item.spuCode,
      spuName: item.spuName,
      warehouseId: state.warehouseId,
      qty: qty,
    };
    skuInfos.push(skuInfo);
  }
  state.form.leaveStockPlanSkuInfos = skuInfos;
};
const initPurchasePlanSkuInfos = () => {
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let item of state.purchaseRequisitionOrder.purchaseRequisitionOrderItems ?? []) {
    let qty = state.plan.purchasePlan?.skuInfos.find(x => x.skuId == item.skuId && x.warehouseId == state.warehouseId)?.qty;
    let skuInfo: Base.SkuInfoResponse = {
      skuId: item.skuId,
      spuId: item.spuId,
      spuCode: item.spuCode,
      spuName: item.spuName,
      warehouseId: state.warehouseId,
      qty: state.plan.leaveStockPlan || state.plan.purchasePlan ? qty : item.qty,
    };
    skuInfos.push(skuInfo);
  }
  state.form.purchasePlanSkuInfos = skuInfos;
};
const autoAssign = async () => {
  window.$loading?.show();
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let item of state.purchaseRequisitionOrder.purchaseRequisitionOrderItems ?? []) {
    var stock = state.stocks.find(x => x.skuId == item.skuId && x.warehouseId == state.warehouseId);
    let noAssignQty = item.qty ?? 0;
    let skuInfo: Base.SkuInfoResponse = {
      skuId: item.skuId,
      spuId: item.spuId,
      spuCode: item.spuCode,
      spuName: item.spuName,
      warehouseId: state.warehouseId,
      qty: null,
    };
    if (stock && noAssignQty > 0) {
      let actualQty = stock.actualQty ?? 0;
      let qty = actualQty - noAssignQty;
      if (qty >= 0) {
        skuInfo.qty = noAssignQty;
      } else if (actualQty > 0) {
        skuInfo.qty = actualQty;
      }
    }
    skuInfos.push(skuInfo);
  }
  state.form.leaveStockPlanSkuInfos = skuInfos;
  window.$loading?.hide();
};
const save = async () => {
  PurchaseRequisitionOrderApi.assign(state.form).then(async () => {
    emitter.emit('purchase-requisition-order-assign');
    await detail();
    await init();
    initLeaveStockPlanSkuInfos();
    initPurchasePlanSkuInfos();
  });
};
watch(
  () => state.form.leaveStockPlanSkuInfos,
  () => {
    let skuInfos = state.form.leaveStockPlanSkuInfos;
    skuInfos.forEach(skuInfo => {
      let purchasePlanSkuInfo = state.form.purchasePlanSkuInfos.find(x => x.skuId == skuInfo.skuId && x.warehouseId == skuInfo.warehouseId);
      let currentSkuInfo = state.purchaseRequisitionOrder.purchaseRequisitionOrderItems?.find(x => x.skuId == skuInfo.skuId);
      let qty = currentSkuInfo?.qty ?? 0;
      let skuInfoQty = skuInfo.qty ?? 0;
      if (skuInfoQty > qty) {
        skuInfo.qty = qty;
      }
      let remainingQty = qty - skuInfoQty;
      if (purchasePlanSkuInfo) {
        purchasePlanSkuInfo.qty = remainingQty > 0 ? remainingQty : null;
      }
    });
  },
  { deep: true }
);
watch(
  () => state.form.purchasePlanSkuInfos,
  () => {
    let skuInfos = state.form.purchasePlanSkuInfos;
    skuInfos.forEach(skuInfo => {
      let leaveStockPlanSkuInfo = state.form.leaveStockPlanSkuInfos.find(x => x.skuId == skuInfo.skuId && x.warehouseId == skuInfo.warehouseId);
      let currentSkuInfo = state.purchaseRequisitionOrder.purchaseRequisitionOrderItems?.find(x => x.skuId == skuInfo.skuId);
      let qty = currentSkuInfo?.qty ?? 0;
      let skuInfoQty = skuInfo.qty ?? 0;
      if (skuInfoQty > qty) {
        skuInfo.qty = qty;
      }
      let remainingQty = qty - skuInfoQty;
      if (leaveStockPlanSkuInfo) {
        leaveStockPlanSkuInfo.qty = remainingQty > 0 ? remainingQty : null;
      }
    });
  },
  { deep: true }
);
onMounted(async () => {
  await detail();
  await init();
  initLeaveStockPlanSkuInfos();
  initPurchasePlanSkuInfos();
});
</script>

<template>
  <q-view is-scroll>
    <template #buttons v-if="state.purchaseRequisitionOrder.status == PurchaseRequisitionOrderStatusEnum.PendingPurchaseCheck">
      <n-popconfirm @positive-click="autoAssign">
        <template #trigger>
          <q-button type="success" icon="fluent-elevator-48-regular">自动分配</q-button>
        </template>
        是否自动分配?
      </n-popconfirm>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">分配</q-button>
    </template>
    <n-form ref="ruleFormRef" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="申购单号" path="number">
            <n-input v-model:value="state.purchaseRequisitionOrder.number" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="流水号" path="serialNumber">
            <n-input v-model:value="state.purchaseRequisitionOrder.serialNumber" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="部门" path="departmentName">
            <n-input v-model:value="state.purchaseRequisitionOrder.departmentName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="公司" path="companyName">
            <n-input v-model:value="state.purchaseRequisitionOrder.companyName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注">
            <n-input disabled :value="state.purchaseRequisitionOrder.remark" placeholder="" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="6">
          <n-form-item label="销售数量">
            <n-input-number disabled :value="state.bulkOrderItem.qty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="抽仓数量">
            <n-input-number disabled :value="state.bulkOrderItem.deductQty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="订购数量">
            <n-input-number disabled :value="state.bulkOrderItem.customizedQty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="已出货数量">
            <n-input-number disabled :value="state.bulkOrderItem.leaveStockQty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi> -->
        <!-- <n-gi :span="4">
          <n-form-item label="欠数">
            <n-input-number disabled :value="state.bulkOrderItem.oweQty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi> -->
      </n-grid>
    </n-form>
    <n-tabs type="card" v-model:value="state.key">
      <n-tab-pane :name="0" :tab="`出库计划(${state.form.leaveStockPlanSkuInfos.reduce((acc, info) => acc + (info.qty ?? 0), 0)})`" display-directive="show">
        <q-table
          :data="state.form.leaveStockPlanSkuInfos"
          :columns="leaveStockPlanTable.tableColumns"
          :row-key="leaveStockPlanTable.rowKey"
          v-model:checked-row-keys="leaveStockPlanTable.form.uniqueValues"
          :flex-height="false"
        ></q-table>
      </n-tab-pane>
      <n-tab-pane :name="1" :tab="`采购计划(${state.form.purchasePlanSkuInfos.reduce((acc, info) => acc + (info.qty ?? 0), 0)})`" display-directive="show">
        <q-table
          :data="state.form.purchasePlanSkuInfos"
          :columns="purchasePlanTable.tableColumns"
          :row-key="purchasePlanTable.rowKey"
          v-model:checked-row-keys="purchasePlanTable.form.uniqueValues"
          :flex-height="false"
        ></q-table>
      </n-tab-pane>
    </n-tabs>
  </q-view>
</template>

<style scoped lang="scss"></style>
