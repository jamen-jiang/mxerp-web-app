<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import DetailForm from './components/detail-form.vue';
import { useRoute } from 'vue-router';
import type { DataTableCreateSummary, FormInst, FormRules } from 'naive-ui';
import EnterStockOrderApi from '@/api/enter-stock-order';
import { ActionEnum, AttributeScopeEnum, EnterStockBusinessTypeEnum, EnterStockOrderStatusEnum, ProductTypeEnum } from '@/enums';
import { license } from '@/constants/license';
import { useDictionaryStore, useTabStore, useEnumStore, useAttributeStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'EnterStockOrderDetail' });
const route = useRoute();
const tabStore = useTabStore();
const dictionaryStore = useDictionaryStore();
const attributeStore = useAttributeStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { productType: route.query.productType as ProductTypeEnum, skuInfos: [], status: EnterStockOrderStatusEnum.Pending } as Warehouse.EnterStockOrderDto,
    id: route.query.id as unknown as number,
    number: route.query.number as unknown as string | undefined,
    action: route.query.action as ActionEnum,
    enterStockBusinessTypeDict: dictionaryStore.getItems('EnterStockBusinessType')?.filter(x => x.value != EnterStockBusinessTypeEnum.ReversalEnterStock),
    businessOrderTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
    view: route.query.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix',
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.EnterStockOrderItemDto, Base.PagedResultRequestDto>({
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
      key: 'supplierCode',
      title: '供应商代码',
      width: 90,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCode,
    },
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
      render: row => row.qty,
    },
    {
      key: 'unit',
      title: '单位',
      width: 50,
      align: 'center',
      render: row => row.unit,
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCode,
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseName,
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
          .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.form.productType)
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
          .filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.form.productType)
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
  ],
});
const summaryColumns: DataTableCreateSummary<Warehouse.EnterStockOrderItemDto> = (pageData: Array<Warehouse.EnterStockOrderItemDto>) => {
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
const detailFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  businessType: [{ required: true, message: '请选择业务类型', trigger: 'change' }],
});
const detail = async () => {
  if (state.id || state.number) {
    await EnterStockOrderApi.detail(state.id, state.number).then(res => {
      state.form = res.data;
      state.view = state.form.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
    });
  }
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const check = async () => {
  if (state.form.id) {
    await EnterStockOrderApi.check([state.form.id]);
    await detail();
  }
};
const save = async () => {
  if (state.form.id) {
    await modify();
  } else {
    await add();
  }
  emitter.emit('enter-stock-order-change');
};
const add = async () => {
  if (!ruleFormRef.value) return;
  try {
    await ruleFormRef.value.validate();
  } catch {
    return;
  }
  const { data } = await EnterStockOrderApi.add(state.form);
  window.$message?.success('保存成功!');
  await tabStore.removeActiveTab();
  routerPush({ name: 'warehouse_enter-stock-order-detail', query: { title: `入库单详情${data ?? ''}`, number: data, action: ActionEnum.DETAIL } });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  try {
    await ruleFormRef.value.validate();
  } catch {
    return;
  }
  await EnterStockOrderApi.modify(state.form);
  window.$message?.success('保存成功!');
  state.action = ActionEnum.DETAIL;
  await detail();
};
const showAddItemForm = () => {
  detailFormRef.value.openDialog(state.form.productType);
};
const showEditItemForm = () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择一项!');
    return;
  }
  if ((form.value.uniqueValues.length ?? 0) > 1) {
    window.$message?.error('只能选择一项!');
    return;
  }
  const row = state.form.skuInfos.find(x => `${x.skuId}|${x.warehouseId}` == form.value.uniqueValues[0]);
  detailFormRef.value.openDialog(state.form.productType, row);
};
const handleSaveItem = async (model: Warehouse.EnterStockOrderItemDto) => {
  if (!state.form.skuInfos) state.form.skuInfos = [];
  if (state.form.skuInfos.indexOf(model) == -1) {
    if (state.form.skuInfos.find(item => item.skuId == model.skuId && item.warehouseId == model.warehouseId)) {
      window.$message?.error('Sku仓库已存在!');
      return;
    }
    state.form.skuInfos.push(model);
  }
  form.value.uniqueValues = [];
  detailFormRef.value.closeDialog();
};
const handleRemoveItem = async () => {
  if (form.value.uniqueValues.length <= 0) {
    window.$message?.error('请选择列表!');
    return;
  }
  form.value.uniqueValues.forEach(key => {
    let index = state.form.skuInfos?.findIndex(x => `${x.skuId}|${x.warehouseId}` == key) ?? -1;
    if (index != -1) {
      state.form.skuInfos?.splice(index, 1);
    }
  });
};

onMounted(async () => {
  await detail();
});
</script>

<template>
  <q-view is-scroll :audit-logs="state.form.auditLogs">
    <template #buttons>
      <n-popconfirm v-if="state.action != ActionEnum.DETAIL" @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.EnterStockOrder.System_EnterStockOrder_Modify, license.EnterStockOrder.System_EnterStockOrder_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button
        v-if="state.form.status == EnterStockOrderStatusEnum.Pending && state.action == ActionEnum.DETAIL && !state.form.relationType"
        type="warning"
        icon="fluent-draw-shape-24-regular"
        :licenses="license.EnterStockOrder.System_EnterStockOrder_Modify"
        @click="edit"
      >
        修改
      </q-button>
      <template v-if="state.action != ActionEnum.ADD">
        <n-popconfirm v-if="state.form.status == EnterStockOrderStatusEnum.Pending" @positive-click="check">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.EnterStockOrder.System_EnterStockOrder_Check" :disabled="state.action != ActionEnum.DETAIL">
              {{ $t('common.audit') }}
            </q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
      </template>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="入库单号" path="number">
            <n-input v-model:value="state.form.number" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="业务类型" path="businessType">
            <q-select v-model:value="state.form.businessType" :options="state.enterStockBusinessTypeDict" :disabled="state.form.relationType || state.action == ActionEnum.DETAIL ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="关联类型" path="relationType">
            <n-input :value="state.form.relationType ? $t(`BusinessOrderTypeEnum.${state.form.relationType}`) : state.form.relationType" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="6">
          <n-form-item label="业务单号" path="businessOrderNumber">
            <n-input v-model:value="state.form.businessOrderNumber" disabled placeholder="" />
          </n-form-item>
        </n-gi> -->
        <n-gi :span="6">
          <n-form-item label="状态" path="status">
            <n-input :value="$t(`EnterStockOrderStatusEnum.${state.form.status}`)" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建人">
            <n-input disabled :value="state.form.creator" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建时间">
            <n-input disabled :value="state.form.creationTime?.toString()" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-tabs type="card" v-model:value="state.view">
            <n-tab-pane tab="二维表" name="matrix" v-if="state.form.productType != ProductTypeEnum.Accessory" display-directive="show">
              <q-sku-info-view :product-type="state.form.productType" v-model:sku-infos="state.form.skuInfos" :is-edit="state.action != ActionEnum.DETAIL"></q-sku-info-view>
            </n-tab-pane>
            <n-tab-pane tab="列表" name="list" display-directive="show">
              <q-table :data="state.form.skuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600">
                <template #buttons>
                  <q-button type="primary" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-apps-add-in-24-regular" @click="showAddItemForm">添加</q-button>
                  <q-button type="warning" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-draw-shape-24-regular" @click="showEditItemForm">修改</q-button>
                  <q-button type="danger" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-delete-28-regular" @click="handleRemoveItem">删除</q-button>
                </template>
              </q-table>
            </n-tab-pane>
          </n-tabs>
        </n-gi>
      </n-grid>
    </n-form>
    <detail-form ref="detailFormRef" @save="handleSaveItem"></detail-form>
  </q-view>
</template>

<style scoped lang="scss"></style>