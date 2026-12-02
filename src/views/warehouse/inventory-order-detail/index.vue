<script lang="tsx" setup>
import DetailForm from './components/detail-form.vue';
import { useRoute } from 'vue-router';
import { ActionEnum, InventoryOrderStatusEnum, ProductTypeEnum } from '@/enums';
import InventoryOrderApi from '@/api/inventory-order';
import { license } from '@/constants/license';
import { DataTableCreateSummary, FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore, useTabStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
defineOptions({ name: 'InventoryOrderDetail' });
const route = useRoute();
const tabStore = useTabStore();
const dictionaryStore = useDictionaryStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { productType: route.query.productType as ProductTypeEnum, skuInfos: [], status: InventoryOrderStatusEnum.Pending } as Warehouse.InventoryOrderResponse,
    id: route.query.id as unknown as number,
    action: route.query.action as ActionEnum,
    view: route.query.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix',
  };
  return data;
};

const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.InventoryOrderItemResponse, Base.PageRequest>({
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
  ],
});
const summaryColumns: DataTableCreateSummary<Warehouse.InventoryOrderItemResponse> = (pageData: Array<Warehouse.InventoryOrderItemResponse>) => {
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
  // warehouseCode: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  // product_Code: [{ required: true, message: '请选择镜种', trigger: 'change' }],
});
const detail = async () => {
  if (!state.id) {
    return;
  }
  await InventoryOrderApi.detail(state.id).then(res => {
    state.form = res.data;
    state.view = state.form.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const check = async () => {
  if (state.id) {
    await InventoryOrderApi.check([state.id]);
    await detail();
  }
};
const save = async () => {
  if (state.form.id) {
    await modify();
  } else {
    await add();
  }
};
const add = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      const { data } = await InventoryOrderApi.add(state.form);
      window.$message?.success('保存成功!');
      await tabStore.removeActiveTab();
      routerPush({ name: 'warehouse_inventory-order-detail', query: { title: '盘点单' + (data.number ?? ''), id: data.id, action: ActionEnum.DETAIL } });
    }
  });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await InventoryOrderApi.modify(state.form);
      window.$message?.success('保存成功!');
      state.action = ActionEnum.DETAIL;
      await detail();
    }
  });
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
  const row = state.form.skuInfos.find(x => `${x.skuId}_${x.warehouseId}` == form.value.uniqueValues[0]);
  detailFormRef.value.openDialog(state.form.productType, row);
};
const handleSaveItem = async (model: Warehouse.InventoryOrderItemResponse) => {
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
  <q-view isScroll :audit-logs="state.form.auditLogs">
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.InventoryOrder.System_InventoryOrder_Modify, license.InventoryOrder.System_InventoryOrder_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" @click="edit" v-if="state.form.status == InventoryOrderStatusEnum.Pending && state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
      <template v-if="state.action != ActionEnum.ADD">
        <n-popconfirm @positive-click="check" v-if="state.form.status == InventoryOrderStatusEnum.Pending">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :disabled="state.action != ActionEnum.DETAIL">{{ $t('common.audit') }}</q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
      </template>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="盘点单号" path="number">
            <n-input disabled v-model:value="state.form.number" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态" path="status">
            <n-input :value="$t(`InventoryOrderStatusEnum.${state.form.status}`)" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建人">
            <n-input disabled :value="state.form.createdByName" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建时间">
            <n-input disabled :value="state.form.createdOn?.toString()" placeholder="" />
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
                  <q-button
                    type="primary"
                    :disabled="state.action == ActionEnum.DETAIL"
                    icon="fluent-apps-add-in-24-regular"
                    @click="showAddItemForm"
                    :licenses="[license.InventoryOrder.System_InventoryOrder_Modify, license.InventoryOrder.System_InventoryOrder_Add]"
                  >
                    添加
                  </q-button>
                  <q-button
                    type="warning"
                    :disabled="state.action == ActionEnum.DETAIL"
                    icon="fluent-draw-shape-24-regular"
                    @click="showEditItemForm"
                    :licenses="[license.InventoryOrder.System_InventoryOrder_Modify, license.InventoryOrder.System_InventoryOrder_Add]"
                  >
                    修改
                  </q-button>
                  <q-button
                    type="danger"
                    :disabled="state.action == ActionEnum.DETAIL"
                    icon="fluent-delete-28-regular"
                    @click="handleRemoveItem"
                    :licenses="[license.InventoryOrder.System_InventoryOrder_Modify, license.InventoryOrder.System_InventoryOrder_Add]"
                  >
                    删除
                  </q-button>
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
