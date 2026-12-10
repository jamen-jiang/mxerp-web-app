<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import { license } from '@/constants/license';
import { AttributeScopeEnum, EnterStockBusinessTypeEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useAttributeStore, useDictionaryStore } from '@/store/modules';
import { DataTableCreateSummary, FormInst, FormRules, NInputNumber } from 'naive-ui';
defineOptions({ name: 'GenerateEnterStockOrderForm' });
const attributeStore = useAttributeStore();
const dictionaryStore = useDictionaryStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    form: [] as Warehouse.GenerateEnterStockOrderFromBatch,
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    productType: undefined as string | undefined,
    enterStockBusinessTypeDict: dictionaryStore.getItems('EnterStockBusinessType')?.filter(x => x.value != EnterStockBusinessTypeEnum.ReversalEnterStock),
    leaveStockBatch: {} as Warehouse.LeaveStockBatchDto,
    view: 'matrix',
  };
  return data;
};
const state = reactive(initData());
const skuInfoViewRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  businessType: [{ required: true, message: '请选择业务类型', trigger: 'change' }],
  remark: [{ required: true, message: '请输入备注', trigger: 'blur' }],
});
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
          <NInputNumber
            value={row.qty}
            showButton={false}
            onUpdateValue={v => {
              if (state.form.skuInfos) {
                state.form.skuInfos[index].qty = v;
              }
            }}
          >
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
  await LeaveStockBatchApi.detail(id).then(res => {
    let skuInfos: Array<Base.SkuInfoDto> = [];
    res.data.skuInfos.forEach(item => {
      let skuInfo: Base.SkuInfoDto = {
        spuId: item.spuId,
        skuId: item.skuId,
        warehouseId: item.warehouseId,
        specAttributes: item.specAttributes,
        //otherAttributes: item.otherAttributes,
        qty: item.qty,
      };
      skuInfos.push(skuInfo);
    });
    state.form = { leaveStockBatchId: res.data.id, remark: res.data.remark, skuInfos: skuInfos, businessType: EnterStockBusinessTypeEnum.OrderEnterStock };
    state.leaveStockBatch = res.data;
  });
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      LeaveStockBatchApi.generateEnterStockOrder(state.form).then(() => {
        window.$message?.success('生成入库单成功!');
        emits('refresh');
        closeDialog();
      });
    }
  });
};
// watch(
//   () => currentSkuInfos,
//   newValue => {
//     let skuInfos = newValue.value.filter(x => x.spuId == skuInfoViewRef.value?.spuId && x.warehouseId == skuInfoViewRef.value?.warehouseId);
//     skuInfos.forEach(skuInfo => {
//       let otherSkuInfo = state.form
//         .find(x => x.leaveStockBatchId == state.key)
//         ?.skuInfos?.find(
//           x =>
//             (x.spuId != skuInfo.spuId || x.warehouseId != skuInfo.warehouseId) &&
//             ((state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId)
//         );
//       let currentSkuInfo = currentLeaveStockBatch.value.skuInfos.find(
//         x => (state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId
//       );
//       let residueQty = currentSkuInfo?.qty ?? 0;
//       let qty = residueQty - (skuInfo.qty ?? 0);
//       if (qty < 0) {
//         skuInfo.qty = residueQty;
//       }
//       qty = qty < 0 ? 0 : qty;
//       if (otherSkuInfo) {
//         otherSkuInfo.qty = qty;
//       }
//       // else {
//       //   skuInfo.qty = (skuInfo.qty ?? 0) + qty;
//       // }
//       skuInfo.otherAttributes = currentSkuInfo?.otherAttributes;
//     });
//   },
//   { deep: true }
// );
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="业务类型" path="businessType">
            <q-select v-model:value="state.form.businessType" :options="state.enterStockBusinessTypeDict" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <n-tabs type="card" v-model:value="state.view">
      <n-tab-pane tab="二维表" name="matrix" v-if="state.leaveStockBatch.productType != ProductTypeEnum.Accessory" display-directive="show">
        <q-sku-info-view ref="skuInfoViewRef" v-model:sku-infos="state.form.skuInfos" :product-type="state.productType" :copy-sku-infos="state.leaveStockBatch.skuInfos" is-edit></q-sku-info-view>
      </n-tab-pane>
      <n-tab-pane tab="列表" name="list" display-directive="show">
        <q-table :data="state.form.skuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600"></q-table>
      </n-tab-pane>
    </n-tabs>
  </q-modal>
</template>

<style scoped lang="scss"></style>