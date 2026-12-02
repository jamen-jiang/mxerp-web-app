<script lang="tsx" setup>
import BasicApi from '@/api/basic';
import PurchaseBatchApi from '@/api/purchase-batch';
import SalesSpuApi from '@/api/sales-spu';
import StockApi from '@/api/stock';
import { license } from '@/constants/license';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'GeneratLeaveStockBatchForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    form: { skuInfos: [] } as Purchase.GenerateLeaveStockBatchFromPurchaseBatch,
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    purchaseBatch: {} as Purchase.PurchaseBatchResponse,
    salesSpu: {} as BasicData.SalesSpuResponse,
    skus: [] as Array<Base.BasicSkuResponse>,
  };
  return data;
};
const state = reactive(initData());
const skuInfoViewRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  remark: [{ required: true, message: '请输入备注', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (id: number) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '生成出库批次';
  await PurchaseBatchApi.detail(id).then(res => {
    state.purchaseBatch = res.data;
    state.form.purchaseBatchId = res.data.id;
    state.form.remark = res.data.purchaseOrderNumber;
  });
  await init();
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
    for (let item of state.purchaseBatch.skuInfos ?? []) {
      let sku = state.skus.find(x => x.spuId == salesSpuAssignItem.spuId && JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
      if (!sku) {
        continue;
      }
      let otherQty = skuInfos
        .filter(x => (x.spuId != salesSpuAssignItem.spuId || x.warehouseId != salesSpuAssignItem.warehouseId) && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
        .reduce((sum, row) => sum + (row.qty ?? 0), 0);
      let alreadyQty = item.pendingLeaveStockQty ?? 0; //+ (item.pendingPurchaseQty ?? 0);
      let noAssignQty = (item.oweQty ?? 0) - otherQty - alreadyQty;
      let skuInfo: Base.SkuInfoResponse = {
        spuId: sku.spuId,
        skuId: sku.skuId,
        warehouseId: salesSpuAssignItem.warehouseId,
        skuAttributes: item.skuAttributes,
        otherAttributes: item.otherAttributes,
        qty: null,
      };
      if (item.spuId == salesSpuAssignItem.spuId) {
        if (noAssignQty > 0) {
          skuInfo.qty = noAssignQty;
        }
      }
      skuInfos.push(skuInfo);
    }
  }
  if (skuInfos.reduce((sum, row) => sum + (row.qty ?? 0), 0) <= 0) {
    skuInfos = [];
    for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
      for (let item of state.purchaseBatch.skuInfos ?? []) {
        let sku = state.skus.find(x => x.spuId == salesSpuAssignItem.spuId && JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
        if (!sku) {
          continue;
        }
        let otherQty = skuInfos
          .filter(x => (x.spuId != salesSpuAssignItem.spuId || x.warehouseId != salesSpuAssignItem.warehouseId) && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
          .reduce((sum, row) => sum + (row.qty ?? 0), 0);
        let alreadyQty = item.pendingLeaveStockQty ?? 0; //+ (item.pendingPurchaseQty ?? 0);
        let noAssignQty = (item.oweQty ?? 0) - otherQty - alreadyQty;
        let skuInfo: Base.SkuInfoResponse = {
          spuId: sku.spuId,
          skuId: sku.skuId,
          warehouseId: salesSpuAssignItem.warehouseId,
          skuAttributes: item.skuAttributes,
          otherAttributes: item.otherAttributes,
          qty: null,
        };
        if (noAssignQty > 0) {
          skuInfo.qty = noAssignQty;
        }
        skuInfos.push(skuInfo);
      }
    }
  }
  state.form.skuInfos = skuInfos;
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      PurchaseBatchApi.generateLeaveStockBatch(state.form).then(() => {
        window.$message?.success('生成出库批次成功!');
        emits('refresh');
        closeDialog();
      });
    }
  });
};
const changeKey = (val: string) => {
  const keys = val.split('|');
  const spuId = parseInt(keys[1]);
  const warehouseId = parseInt(keys[2]);
  let skuInfos = state.form.skuInfos.filter(x => x.spuId == spuId && x.warehouseId == warehouseId);
  let currentQty = skuInfos.reduce((acc, item) => {
    // 注意：如果字段可能为 undefined 或 null，用 (item.price || 0) 兜底
    return acc + (item.qty || 0);
  }, 0); // 初始值 0
  const otherGroups = state.form.skuInfos
    .filter(x => x.spuId != spuId || x.warehouseId != warehouseId)
    .reduce<{ spuId?: number | null; warehouseId?: number | null; items: Array<Base.SkuInfoResponse> }[]>((acc, item) => {
      //                       ↑ 这里指定 acc 的类型
      let group = acc.find(g => g.spuId === item.spuId && g.warehouseId === item.warehouseId);
      if (!group) {
        group = {
          spuId: item.spuId,
          warehouseId: item.warehouseId,
          items: [],
        };
        acc.push(group);
      }
      group.items.push(item);
      return acc;
    }, []);
  if (otherGroups.length > 0 && currentQty == 0) {
    let index: number | undefined = undefined;
    for (let i = 0; i < otherGroups.length; i++) {
      let qty = otherGroups[i].items.reduce((acc, item) => {
        // 注意：如果字段可能为 undefined 或 null，用 (item.price || 0) 兜底
        return acc + (item.qty || 0);
      }, 0);
      if (qty > 0) {
        if (index == undefined) {
          index = i;
        } else {
          index = undefined;
          break;
        }
      }
    }
    if (index != undefined) {
      let otherSkuInfos = otherGroups[index].items;
      skuInfos.forEach(skuInfo => {
        let otherSkuInfo = otherSkuInfos.find(x => JSON.stringify(x.skuAttributes) == JSON.stringify(skuInfo.skuAttributes));
        skuInfo.qty = otherSkuInfo?.qty;
      });
    }
  }
};

watch(
  () => state.form.skuInfos,
  () => {
    let skuInfos = state.form.skuInfos.filter(x => x.spuId == skuInfoViewRef.value.spuId && x.warehouseId == skuInfoViewRef.value.warehouseId);
    skuInfos.forEach(skuInfo => {
      let otherSkuInfos = state.form.skuInfos.filter(
        x => (x.spuId != skuInfo.spuId || x.warehouseId != skuInfo.warehouseId) && JSON.stringify(x.skuAttributes) == JSON.stringify(skuInfo.skuAttributes)
      );
      let currentSkuInfo = state.purchaseBatch.skuInfos?.find(x => JSON.stringify(x.skuAttributes) == JSON.stringify(skuInfo.skuAttributes));
      let noAssignQty = (currentSkuInfo?.oweQty ?? 0) - (currentSkuInfo?.pendingLeaveStockQty ?? 0); //- (currentSkuInfo?.pendingPurchaseQty ?? 0);
      var qty = noAssignQty - (skuInfo.qty ?? 0);
      if (qty < 0) {
        skuInfo.qty = noAssignQty;
      }
      qty = qty < 0 ? 0 : qty;
      if (otherSkuInfos.length > 0) {
        otherSkuInfos.forEach(otherSkuInfo => {
          otherSkuInfo.qty = null;
        });
      }
      // else {
      //   skuInfo.qty = (skuInfo.qty ?? 0) + qty;
      // }
      skuInfo.otherAttributes = currentSkuInfo?.otherAttributes;
    });
  },
  { deep: true }
);
/** 加载基础数据,字典等 */
const init = async () => {
  await SalesSpuApi.detail(state.purchaseBatch.salesSpuId ?? 0).then(async res => {
    state.salesSpu = res.data;
    for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
      await BasicApi.getSkus(undefined, salesSpuAssignItem.spuId).then(res => {
        state.skus.push(...res.data);
      });
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <!-- <n-popconfirm @positive-click="autoAssign">
        <template #trigger>
          <q-button type="success" icon="fluent-elevator-48-regular">自动分配</q-button>
        </template>
        是否自动分配?
      </n-popconfirm> -->
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseBatch.System_PurchaseBatch_GenerateLeaveStockBatch">生成</q-button>
        </template>
        是否生成?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <q-sku-info-view
      ref="skuInfoViewRef"
      :product-type="state.purchaseBatch.productType"
      v-model:sku-infos="state.form.skuInfos"
      is-edit
      :has-tab-event="false"
      @change-key="changeKey"
    ></q-sku-info-view>
  </q-modal>
</template>

<style scoped lang="scss"></style>
