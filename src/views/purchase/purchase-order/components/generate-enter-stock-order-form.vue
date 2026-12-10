<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import PurchaseOrderApi from '@/api/purchase-order';
import { license } from '@/constants/license';
import { AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useAttributeStore } from '@/store/modules';
import { DataTableCreateSummary, NInputNumber } from 'naive-ui';
defineOptions({ name: 'GenerateEnterStockOrderForm' });
const attributeStore = useAttributeStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    form: { skuInfos: [] } as Warehouse.GenerateEnterStockOrderFromPurchaseOrder,
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 650,
    },
    productType: undefined as string | undefined,
    purchaseOrder: {} as Purchase.PurchaseOrderDto,
    key: undefined as number | undefined,
    view: 'matrix',
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Base.SkuInfoDto, Base.PagedResultRequestDto>({
  rowKey: row => `${row.skuId}|${row.warehouseId}`,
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
      width: 100,
      align: 'center',
      render(row, index) {
        return (
          <NInputNumber value={row.qty} showButton={false} onUpdateValue={v => (state.form.skuInfos![index].qty = v)}>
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
const openDialog = async (productType: string, id: number) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '生成入库单';
  state.productType = productType;
  state.view = state.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
  await detail(id);
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  PurchaseOrderApi.generateEnterStockOrder(state.form).then(() => {
    window.$message?.success('生成入库单成功!');
    emits('refresh');
    closeDialog();
  });
};
const detail = async (id: number) => {
  await PurchaseOrderApi.detail(id).then(res => {
    state.purchaseOrder = res.data;
    state.form = { purchaseOrderId: res.data.id, skuInfos: JSON.parse(JSON.stringify(res.data.skuInfos)) };
    // state.form.skuInfos?.forEach(item => {
    //   item.qty = (item.oweQty ?? 0) - (item.pendingEnterStockQty ?? 0);
    // });
  });
};
watch(
  () => state.form.skuInfos,
  newValue => {
    let skuInfos = newValue;
    skuInfos?.forEach(skuInfo => {
      let otherSkuInfos = state.form.skuInfos?.filter(
        x =>
          (x.spuId != skuInfo.spuId || x.warehouseId != skuInfo.warehouseId) &&
          ((state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId)
      );
      let currentSkuInfo = state.purchaseOrder.skuInfos.find(
        x => (state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId
      );
      let residueQty = currentSkuInfo?.oweQty ?? 0;
      var qty = residueQty - (skuInfo.qty ?? 0);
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
          <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseOrder.System_PurchaseOrder_GenerateEnterStockOrder">生成</q-button>
        </template>
        是否生成?
      </n-popconfirm>
    </template>
    <n-tabs type="card" v-model:value="state.view">
      <n-tab-pane tab="二维表" name="matrix" v-if="state.purchaseOrder.productType != ProductTypeEnum.Accessory" display-directive="show">
        <q-sku-info-view :product-type="state.productType" v-model:sku-infos="state.form.skuInfos" is-edit :has-tab-event="false"></q-sku-info-view>
      </n-tab-pane>
      <n-tab-pane tab="列表" name="list" display-directive="show">
        <q-table :data="state.form.skuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600"></q-table>
      </n-tab-pane>
    </n-tabs>
  </q-modal>
</template>

<style scoped lang="scss"></style>