<script lang="tsx" setup>
import BasicApi from '@/api/basic';
import BulkOrderItemApi from '@/api/bulk-order-item';
import SalesSpuApi from '@/api/sales-spu';
import StockApi from '@/api/stock';
import { license } from '@/constants/license';
import { BulkOrderStatusEnum } from '@/enums';
import { useDictionaryStore } from '@/store/modules';
import { emitter } from '@/utils/event-bus';
import { useRoute } from 'vue-router';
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
    productType: route.query.productType as string,
    bulkOrderItemId: route.query.bulkOrderItemId as unknown as number,
    bulkOrderItem: {} as Sales.BulkOrderItemQueryResponse,
    bulkOrderItemPlan: {} as Plan.PlanResponse,
    form: { leaveStockPlanSkuInfos: [], purchasePlanSkuInfos: [] } as Sales.AssignBulkOrderItem,
    warehouses: [] as Array<BasicData.WarehouseResponse>,
    salesSpu: {} as BasicData.SalesSpuResponse,
    skus: [] as Array<Base.BasicSkuResponse>,
  };
  return data;
};
const state = reactive(initData());
const leaveStockPlanSkuInfoViewRef = ref();
const purchasePlanSkuInfoViewRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await SalesSpuApi.detail(state.bulkOrderItem.salesSpuId ?? 0).then(async res => {
    state.salesSpu = res.data;
    for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
      await BasicApi.getSkus(undefined, salesSpuAssignItem.spuId).then(res => {
        state.skus.push(...res.data);
      });
    }
  });
};
const detail = async () => {
  await BulkOrderItemApi.detail(state.bulkOrderItemId).then(res => {
    state.bulkOrderItem = res.data;
    state.form.id = state.bulkOrderItem.id;
  });
  await BulkOrderItemApi.getPlan(state.bulkOrderItemId).then(res => {
    state.bulkOrderItemPlan = res.data;
  });
};
const initLeaveStockPlanSkuInfos = () => {
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems?.sort((a, b) => (a.sequence || 0) - (b.sequence || 0)) ?? []) {
    for (let item of state.bulkOrderItem.skuInfos ?? []) {
      let sku = state.skus.find(x => x.spuId == salesSpuAssignItem.spuId && JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
      if (!sku) {
        continue;
      }
      let qty = state.bulkOrderItemPlan.leaveStockPlan?.skuInfos.find(x => x.skuId == sku.skuId && x.warehouseId == salesSpuAssignItem.warehouseId)?.qty;
      let skuInfo: Base.SkuInfoResponse = {
        spuId: sku.spuId,
        skuId: sku.skuId,
        warehouseId: salesSpuAssignItem.warehouseId,
        skuAttributes: item.skuAttributes,
        otherAttributes: item.otherAttributes,
        qty: qty,
      };
      skuInfos.push(skuInfo);
    }
  }
  state.form.leaveStockPlanSkuInfos = skuInfos;
};
const initPurchasePlanSkuInfos = () => {
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems?.sort((a, b) => Number(b.isPriorityCustomized) - Number(a.isPriorityCustomized) || (a.sequence ?? 0) - (b.sequence ?? 0)) ?? []) {
    for (let item of state.bulkOrderItem.skuInfos ?? []) {
      let sku = state.skus.find(x => x.spuId == salesSpuAssignItem.spuId && JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
      if (!sku) {
        continue;
      }
      let skuInfo: Base.SkuInfoResponse = {
        spuId: sku.spuId,
        skuId: sku.skuId,
        warehouseId: salesSpuAssignItem.warehouseId,
        skuAttributes: item.skuAttributes,
        otherAttributes: item.otherAttributes,
      };
      if (state.bulkOrderItemPlan.leaveStockPlan || state.bulkOrderItemPlan.purchasePlan) {
        let qty = state.bulkOrderItemPlan.purchasePlan?.skuInfos.find(x => x.skuId == sku.skuId && x.warehouseId == salesSpuAssignItem.warehouseId)?.qty;
        skuInfo.qty = qty;
      } else {
        let noAssignQty = (item.qty ?? 0) - skuInfos.filter(x => JSON.stringify(x.skuAttributes) == JSON.stringify(item.skuAttributes)).reduce((sum, row) => sum + (row.qty ?? 0), 0);
        if (noAssignQty > 0) {
          skuInfo.qty = noAssignQty;
        }
      }
      skuInfos.push(skuInfo);
    }
  }
  state.form.purchasePlanSkuInfos = skuInfos;
};
const autoAssign = async () => {
  window.$loading?.show();
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems?.sort((a, b) => (a.sequence || 0) - (b.sequence || 0)) ?? []) {
    for (let item of state.bulkOrderItem.skuInfos ?? []) {
      let sku = state.skus.find(x => x.spuId == salesSpuAssignItem.spuId && JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
      if (!sku) {
        continue;
      }
      const { data: stock } = await StockApi.detail(state.salesSpu.productType ?? '', sku.skuId ?? 0, salesSpuAssignItem.warehouseId ?? 0);
      let otherQty = skuInfos
        .filter(x => x.warehouseId == salesSpuAssignItem.warehouseId && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
        .reduce((sum, row) => sum + (row.qty ?? 0), 0);
      // +
      // state.form.skuInfos
      //   .filter(x => x.warehouseId == salesSpuAssignItem.warehouseId && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
      //   .reduce((sum, row) => sum + (row.qty ?? 0), 0);
      let currentQty = state.bulkOrderItemPlan.leaveStockPlan?.skuInfos.find(x => x.skuId == sku.skuId && x.warehouseId == salesSpuAssignItem.warehouseId)?.qty;
      let noAssignQty = (item.qty ?? 0) - otherQty;
      let skuInfo: Base.SkuInfoResponse = {
        spuId: sku.spuId,
        skuId: sku.skuId,
        warehouseId: salesSpuAssignItem.warehouseId,
        skuAttributes: item.skuAttributes,
        otherAttributes: item.otherAttributes,
        qty: null,
      };
      if (stock && noAssignQty > 0) {
        let actualQty = (stock.actualQty ?? 0) + (currentQty ?? 0);
        let qty = actualQty - noAssignQty;
        if (qty >= 0) {
          skuInfo.qty = noAssignQty;
        } else if (actualQty > 0) {
          skuInfo.qty = actualQty;
        }
      }
      skuInfos.push(skuInfo);
    }
  }
  state.form.leaveStockPlanSkuInfos = skuInfos;
  state.form.purchasePlanSkuInfos.forEach(item => {
    item.qty = null;
  });
  window.$loading?.hide();
};
const save = async () => {
  BulkOrderItemApi.assign(state.form).then(async () => {
    emitter.emit('bulk-order-item-assign');
    window.$message?.success('分配成功!');
    await detail();
    initLeaveStockPlanSkuInfos();
    initPurchasePlanSkuInfos();
  });
};
// skuAttributes 的判等口径不变（还是同一份 JSON.stringify 结果），但每条只算一次；
// 原来每次比较都现场序列化两个对象，一趟同步就是 匹配项 × 全表 × 2 次 stringify。
const NO_SKU_ATTRIBUTES = '__no_skuAttributes__';
const skuAttributesKeyCache = new Map<unknown, string>();
function skuAttributesKey(x: { skuAttributes?: Record<string, any> | null }) {
  const attrs = x.skuAttributes;
  // 逐字对齐 JSON.stringify 的结果：undefined 序列化和自身都不相等，null 序列化成 'null'
  if (attrs === undefined) return NO_SKU_ATTRIBUTES;
  if (attrs === null) return 'null';
  let key = skuAttributesKeyCache.get(attrs);
  if (key === undefined) {
    key = JSON.stringify(attrs);
    skuAttributesKeyCache.set(attrs, key);
  }
  return key;
}

/**
 * 同步数量（合并 purchase 和 leave 逻辑）
 * @param type 'purchase' 或 'leave'，决定来源列表、排序规则和交叉匹配条件
 */
function syncQuantities(type: 'purchase' | 'leave') {
  const isPurchase = type === 'purchase';

  // 1. 确定源列表和目标列表
  const sourceList = isPurchase ? state.form.purchasePlanSkuInfos : state.form.leaveStockPlanSkuInfos;
  const targetList = isPurchase ? state.form.leaveStockPlanSkuInfos : state.form.purchasePlanSkuInfos;

  // 订单 SKU 按属性建一次索引，替代每个匹配项都 find 一遍（find 取第一条，这里同样只留第一条）
  const bulkItemByAttributes = new Map<string, Sales.BulkOrderItemSkuInfoResponse>();
  for (const x of state.bulkOrderItem.skuInfos ?? []) {
    const key = skuAttributesKey(x);
    if (!bulkItemByAttributes.has(key)) bulkItemByAttributes.set(key, x);
  }

  // 2. 排序（完全保留原逻辑）
  const assignItems =
    state.salesSpu.salesSpuAssignItems?.sort((a, b) => {
      if (!isPurchase) {
        // leave 计划：先按 isPriorityCustomized 降序，再按 sequence
        const priorityDiff = Number(b.isPriorityCustomized) - Number(a.isPriorityCustomized);
        if (priorityDiff !== 0) return priorityDiff;
      }
      // purchase 计划：仅按 sequence
      return (a.sequence || 0) - (b.sequence || 0);
    }) ?? [];

  // 3. 遍历每个销售 SPU 分配项
  for (const salesSpuAssignItem of assignItems) {
    const matchedItems = sourceList.filter(x => x.spuId === salesSpuAssignItem.spuId && x.warehouseId === salesSpuAssignItem.warehouseId);
    const crossList = targetList.filter(x => x.spuId == salesSpuAssignItem.spuId && x.warehouseId == salesSpuAssignItem.warehouseId);

    for (const item of matchedItems) {
      // 4. 查找 bulkOrderItem 中的对应 SKU（按 skuAttributes 的序列化结果比较）
      const key = skuAttributesKey(item);
      const bulkItem = bulkItemByAttributes.get(key);
      const totalQty = bulkItem?.qty ?? 0;

      // 5. 限制当前数量不超过总量
      let currentQty = item.qty ?? 0;
      if (currentQty > totalQty) {
        item.qty = totalQty;
        currentQty = totalQty;
      }

      // 6. 计算其他分组的相同 SKU 数量（source 和 target）
      let otherMatcheQty = 0;
      let otherCrossMatcheQty = 0;
      for (const x of sourceList) {
        if ((x.spuId !== salesSpuAssignItem.spuId || x.warehouseId !== salesSpuAssignItem.warehouseId) && skuAttributesKey(x) === key) {
          otherMatcheQty += x.qty ?? 0;
        }
      }
      for (const x of targetList) {
        if ((x.spuId !== salesSpuAssignItem.spuId || x.warehouseId !== salesSpuAssignItem.warehouseId) && skuAttributesKey(x) === key) {
          otherCrossMatcheQty += x.qty ?? 0;
        }
      }

      // 7. 计算剩余可分配量
      let remaining = totalQty - currentQty - otherMatcheQty - otherCrossMatcheQty;
      if (remaining < 0) {
        item.qty = 0;
        continue;
      }

      // 8. 从 crossList 中筛选交叉匹配项（差异点：purchase 用 skuId+warehouseId，leave 用 skuAttributes）
      let crossMatches;
      if (isPurchase) {
        crossMatches = crossList.filter(x => x.skuId == item.skuId && x.warehouseId == item.warehouseId);
      } else {
        crossMatches = crossList.filter(x => skuAttributesKey(x) === key);
      }

      // 9. 调用分配函数（原 allocateRemaining 保持不变）
      allocateRemaining(crossMatches, remaining);

      // 10. 复制其他属性
      item.otherAttributes = bulkItem?.otherAttributes;
    }
  }
}

// 原 allocateRemaining 函数保持不变（未改动）
function allocateRemaining(crossMatches: Array<Base.SkuInfoResponse>, remaining: number) {
  let total = crossMatches.reduce((sum, i) => sum + (i.qty ?? 0), 0);
  const processItem = (item: Base.SkuInfoResponse, curRemaining: number): number => {
    const itemQty = item.qty ?? 0;
    if (itemQty >= curRemaining) {
      total = total - itemQty + curRemaining;
      item.qty = curRemaining;
      return 0;
    } else {
      const newQty = total > itemQty ? itemQty : curRemaining;
      total = total - itemQty + newQty;
      item.qty = newQty;
      const nextRemaining = curRemaining - newQty;
      return nextRemaining < 0 ? 0 : nextRemaining;
    }
  };
  for (const item of crossMatches) {
    remaining = processItem(item, remaining);
  }
}

// 保留原有的两个 watch，分别触发对应的同步
watch(
  () => state.form.purchasePlanSkuInfos,
  () => {
    syncQuantities('purchase');
  },
  { deep: true }
);

watch(
  () => state.form.leaveStockPlanSkuInfos,
  () => {
    syncQuantities('leave');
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
    <template #buttons v-if="state.bulkOrderItem.status == BulkOrderStatusEnum.Pending">
      <!-- <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="handleSelect">导出模版</q-button> -->
      <n-popconfirm @positive-click="autoAssign">
        <template #trigger>
          <q-button type="success" icon="fluent-elevator-48-regular">自动分配</q-button>
        </template>
        是否自动分配?
      </n-popconfirm>
      <!-- <n-popconfirm @positive-click="assign(LeaveStockOrderTypeEnum.Deduct)">
        <template #trigger>
          <q-button type="success" icon="fluent-elevator-48-regular">全抽仓</q-button>
        </template>
        是否全抽仓?
      </n-popconfirm>
      <n-popconfirm @positive-click="assign(LeaveStockOrderTypeEnum.Customized)">
        <template #trigger>
          <q-button type="success" icon="fluent-elevator-48-regular">全订购</q-button>
        </template>
        是否全订购?
      </n-popconfirm> -->
      <q-button type="primary" icon="fluent-save-28-regular" @click="save" :licenses="license.BulkOrderItem.System_BulkOrderItem_Assign">分配</q-button>
    </template>
    <n-form ref="ruleFormRef" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="订单号">
            <n-input disabled :value="state.bulkOrderItem.number ?? ''" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户单号">
            <n-input disabled :value="state.bulkOrderItem.customerOrderNumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="公司订单编号">
            <n-input disabled :value="state.bulkOrderItem.orderRef" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户PO号">
            <n-input disabled :value="state.bulkOrderItem.customerPONumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户流水号">
            <n-input disabled :value="state.bulkOrderItem.customerSerialNumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="运输方式">
            <n-input disabled :value="dictionaryStore.getLabel('TransportWay', state.bulkOrderItem.transportWay)" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品代码">
            <n-input disabled :value="state.bulkOrderItem.salesSpuCode" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品名称">
            <n-input disabled :value="state.bulkOrderItem.salesSpuName" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="订单备注">
            <n-input disabled :value="state.bulkOrderItem.bulkOrderRemark" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="备注">
            <n-input disabled :value="state.bulkOrderItem.remark" placeholder="" />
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
        <q-sku-info-view ref="leaveStockPlanSkuInfoViewRef" :product-type="state.productType" v-model:sku-infos="state.form.leaveStockPlanSkuInfos" is-edit :has-tab-event="false"></q-sku-info-view>
      </n-tab-pane>
      <n-tab-pane :name="1" :tab="`采购计划(${state.form.purchasePlanSkuInfos.reduce((acc, info) => acc + (info.qty ?? 0), 0)})`" display-directive="show">
        <q-sku-info-view ref="purchasePlanSkuInfoViewRef" :product-type="state.productType" v-model:sku-infos="state.form.purchasePlanSkuInfos" is-edit :has-tab-event="false"></q-sku-info-view>
      </n-tab-pane>
    </n-tabs>
  </q-view>
</template>

<style scoped lang="scss"></style>
