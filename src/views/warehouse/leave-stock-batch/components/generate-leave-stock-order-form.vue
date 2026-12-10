<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import { license } from '@/constants/license';
import { AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useAttributeStore } from '@/store/modules';
import { DataTableCreateSummary, NInputNumber } from 'naive-ui';
defineOptions({ name: 'GenerateLeaveStockOrderForm' });
const attributeStore = useAttributeStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    form: [] as Array<Warehouse.GenerateLeaveStockOrderFromBatch>,
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    productType: undefined as string | undefined,
    leaveStockBatchs: [] as Array<Warehouse.LeaveStockBatchDto>,
    key: undefined as number | undefined,
    view: 'matrix',
  };
  return data;
};
const state = reactive(initData());
const skuInfoViewRefs = ref<Array<any>>([]);
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Base.SkuInfoDto, Base.PagedResultRequestDto>({
  rowKey: row => `${row.skuId}|${row.warehouseId}`,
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
      key: 'spuAttributes',
      title: '产品属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        attributeStore.attributes
          .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.productType)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .forEach(item => {
            let value = row.spuAttributes ? (row.spuAttributes[item.code!] ?? '') : '';
            if (Array.isArray(value)) {
              value = value.join(',');
            }
            content.push(`${item.name}: ${value}`);
          });
        return content.join('  ');
      },
    },
    {
      key: 'specAttributes',
      title: 'Sku属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        attributeStore.attributes
          .filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.productType)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .forEach(item => {
            let value = row.specAttributes ? (getSpecAttributeValue(row.specAttributes, item.code) ?? '') : '';
            if (Array.isArray(value)) {
              value = value.join(',');
            }
            content.push(`${item.name}: ${value}`);
          });
        return content.join('  ');
      },
    },
    {
      key: 'otherAttributes',
      title: '其他属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        if (row.otherAttributes) {
          Object.entries(row.otherAttributes).forEach(([key, value]) => {
            let v = value;
            if (Array.isArray(value)) {
              v = value.join(',');
            }
            content.push(`${key}: ${v}`);
          });
        }
        return content.join('  ');
      },
    },
    {
      key: 'qty',
      title: '数量',
      width: 150,
      align: 'center',
      render(row, index) {
        return (
          <NInputNumber value={row.qty} showButton={false} onUpdateValue={v => (currentSkuInfos.value[index].qty = v)}>
            {{ suffix: () => row.unit }}
          </NInputNumber>
        );
      },
    },
    {
      key: 'warheouseCode',
      title: '仓库',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCode,
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Base.SkuInfoDto> = (pageData: Array<Base.SkuInfoDto>) => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
  };
};
// 打开弹窗
const openDialog = async (productType: string, ids: Array<number>) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '生成出库单';
  state.productType = productType;
  state.view = state.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
  for (let id of ids) {
    await LeaveStockBatchApi.detail(id).then(res => {
      let skuInfos: Array<Base.SkuInfoDto> = [];
      res.data.skuInfos.forEach(item => {
        let skuInfo: Base.SkuInfoDto = {
          id: item.id,
          spuId: item.spuId,
          skuId: item.skuId,
          warehouseId: item.warehouseId,
          specAttributes: item.specAttributes,
          otherAttributes: item.otherAttributes,
          qty: item.qty,
        };
        skuInfos.push(skuInfo);
      });
      state.form.push({ leaveStockBatchId: res.data.id, skuInfos: skuInfos });
      state.leaveStockBatchs.push(res.data);
      if (!state.key) {
        state.key = res.data.id ?? undefined;
      }
    });
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  LeaveStockBatchApi.generateLeaveStockOrder(state.form).then(() => {
    window.$message?.success('生成出库单成功!');
    emits('refresh');
    closeDialog();
  });
};
const currentSkuInfos = computed({
  get: () => {
    let skuInfos = state.form.find(x => x.leaveStockBatchId == state.key)?.skuInfos;
    return skuInfos ?? [];
  },
  set: newValue => {
    state.form.forEach(item => {
      if (item.leaveStockBatchId == state.key) {
        item.skuInfos = newValue ?? [];
      }
    });
  },
});
const currentLeaveStockBatch = computed(() => {
  let leaveStockBatch = state.leaveStockBatchs.find(x => x.id == state.key);
  return leaveStockBatch ?? ({} as Warehouse.LeaveStockBatchDto);
});
watch(
  () => currentSkuInfos,
  newValue => {
    let skuInfos = newValue.value.filter(x => x.spuId == skuInfoViewRef.value?.spuId && x.warehouseId == skuInfoViewRef.value?.warehouseId);
    skuInfos.forEach(skuInfo => {
      let otherSkuInfos = state.form
        .find(x => x.leaveStockBatchId == state.key)
        ?.skuInfos?.filter(
          x =>
            (x.spuId != skuInfo.spuId || x.warehouseId != skuInfo.warehouseId) &&
            ((state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId)
        );
      let currentSkuInfo = currentLeaveStockBatch.value.skuInfos.find(
        x => (state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId
      );
      let residueQty = currentSkuInfo?.qty ?? 0;
      let qty = residueQty - (skuInfo.qty ?? 0);
      if (qty < 0) {
        skuInfo.qty = residueQty;
        qty = 0;
      }
      otherSkuInfos?.forEach(item => {
        if (qty === 0) {
          // 如果已无剩余，则将当前 item 数量置为 0（或保持原样，视业务而定）
          item.qty = 0;
        } else {
          const itemQty = item.qty ?? 0; // 获取现有数量，若无则视为0
          if (itemQty <= qty) {
            // 情况1：itemQty <= qty，保持原值，并减少 qty
            // item.qty 保持不变（已经是 itemQty）
            qty -= itemQty;
          } else {
            // 情况2：itemQty > qty，将 item.qty 设为 qty，qty 清零
            item.qty = qty;
            qty = 0;
          }
        }
      });
      skuInfo.otherAttributes = currentSkuInfo?.otherAttributes;
    });
  },
  { deep: true }
);
const getTab = (id: number) => {
  var item = state.leaveStockBatchs.find(x => x.id == id);
  return `${item?.number}`;
};
function setCurrentSkuInfoViewRefs(el: Element | globalThis.ComponentPublicInstance | null, key: number) {
  if (el) skuInfoViewRefs.value[key] = el;
}
const skuInfoViewRef = computed(() => {
  return state.key ? skuInfoViewRefs.value[state.key] : undefined;
});
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_GenerateLeaveStockOrder">生成</q-button>
        </template>
        是否生成?
      </n-popconfirm>
    </template>
    <n-tabs type="card" v-model:value="state.key">
      <n-tab-pane :key="index" :tab="getTab(item.leaveStockBatchId ?? 0)" :name="item.leaveStockBatchId ?? 0" v-for="(item, index) in state.form">
        <n-tabs type="card" v-model:value="state.view">
          <n-tab-pane tab="二维表" name="matrix" v-if="currentLeaveStockBatch.productType != ProductTypeEnum.Accessory" display-directive="show">
            <q-sku-info-view
              :ref="el => setCurrentSkuInfoViewRefs(el, item.leaveStockBatchId ?? 0)"
              v-model:sku-infos="currentSkuInfos"
              :product-type="state.productType"
              :copy-sku-infos="currentLeaveStockBatch.skuInfos"
              is-edit
            ></q-sku-info-view>
          </n-tab-pane>
          <n-tab-pane tab="列表" name="list" display-directive="show">
            <q-table :data="currentSkuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600"></q-table>
          </n-tab-pane>
        </n-tabs>
      </n-tab-pane>
    </n-tabs>
  </q-modal>
</template>

<style scoped lang="scss"></style>