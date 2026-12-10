<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import { useRoute } from 'vue-router';
import type { DataTableCreateSummary, FormInst, FormRules } from 'naive-ui';
import PurchaseBatchApi from '@/api/purchase-batch';
import { ActionEnum, AttributeScopeEnum, BusinessOrderTypeEnum, ProductTypeEnum, PurchaseBatchStatusEnum } from '@/enums';
import { useDictionaryStore, useTabStore, useEnumStore, useAttributeStore, useAuthStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import DepartmentApi from '@/api/department';
import { toTree } from '@/utils/array';
import { license } from '@/constants/license';
defineOptions({ name: 'PurchaseBatchDetail' });
const route = useRoute();
const tabStore = useTabStore();
const dictionaryStore = useDictionaryStore();
const authStore = useAuthStore();
const attributeStore = useAttributeStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { productType: route.query.productType as ProductTypeEnum, status: PurchaseBatchStatusEnum.Pending, skuInfos: [] } as Purchase.PurchaseBatchDto,
    id: route.query.id as unknown as number,
    action: route.query.action as ActionEnum,
    departments: [] as System.DepartmentTreeDto[],
    relationTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
    view: route.query.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix',
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Purchase.PurchaseBatchItemDto, Base.PagedResultRequestDto>({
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
const summaryColumns: DataTableCreateSummary<Purchase.PurchaseBatchItemDto> = (pageData: Array<Purchase.PurchaseBatchItemDto>) => {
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
  departmentId: [{ type: 'number', required: true, message: '请选择部门', trigger: 'change' }],
  price: [{ type: 'number', required: true, message: '请输入价格', trigger: 'blur' }],
  code: [
    { required: true, message: '请输入销售镜种代码', trigger: 'blur' },
    { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入销售镜种名称', trigger: 'blur' },
    { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  ],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await DepartmentApi.getBasicDepartments().then(res => {
    const userInfo = authStore.userInfo;
    const currentDepartments = res.data.filter(x => (userInfo.departmentIds?.indexOf(x.id ?? 0) ?? 0) != -1);
    const levels: Array<number> = [];
    for (const department of currentDepartments) {
      if (department.level) {
        department.level.split(',').forEach(x => {
          levels.push(parseInt(x));
        });
      }
    }
    for (const department of res.data.filter(x => levels.indexOf(x.id ?? 0) != -1)) {
      department.disabled = true;
      currentDepartments.push(department);
    }
    state.departments = toTree(currentDepartments);
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await PurchaseBatchApi.detail(state.id).then(res => {
    state.form = res.data;
    state.view = state.form.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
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
      const { data } = await PurchaseBatchApi.add(state.form);
      window.$message?.success('保存成功!');
      await tabStore.removeActiveTab();
      routerPush({ name: 'purchase_purchase-batch-detail', query: { title: `采购批次详情${data.number}`, id: data.id, action: ActionEnum.DETAIL } });
    }
  });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await PurchaseBatchApi.modify(state.form);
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
  const row = state.form.skuInfos.find(x => `${x.skuId}|${x.warehouseId}` == form.value.uniqueValues[0]);
  detailFormRef.value.openDialog(state.form.productType, row);
};
const handleSaveItem = async (model: Purchase.PurchaseOrderItemDto) => {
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
  await init();
  await detail();
});
</script>

<template>
  <q-view is-scroll :audit-logs="state.form.auditLogs">
    <template #buttons>
      <n-popconfirm v-if="state.action != ActionEnum.DETAIL" @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.PurchaseBatch.System_PurchaseBatch_Modify, license.PurchaseBatch.System_PurchaseBatch_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button
        v-if="state.form.status == PurchaseBatchStatusEnum.Pending && state.action == ActionEnum.DETAIL && !state.form.relationType"
        type="warning"
        icon="fluent-draw-shape-24-regular"
        :licenses="license.PurchaseBatch.System_PurchaseBatch_Modify"
        @click="edit"
      >
        修改
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL || (state.form.relationType ? true : false)">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="采购批次号" path="number">
            <n-input v-model:value="state.form.number" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="关联类型" path="relationType">
            <n-input :value="state.form.relationType ? $t(`BusinessOrderTypeEnum.${state.form.relationType}`) : state.form.relationType" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="关联号" path="relationNumber">
            <n-input v-model:value="state.form.relationNumber" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="state.form.productType == ProductTypeEnum.Accessory">
          <n-form-item label="下单公司">
            <n-input :value="state.form.companyName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="state.form.productType == ProductTypeEnum.Accessory">
          <n-form-item label="下单部门">
            <n-input :value="state.form.departmentName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态" path="status">
            <n-input :value="$t(`PurchaseBatchStatusEnum.${state.form.status}`)" disabled placeholder="" />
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
              <q-sku-info-view :product-type="state.form.productType" v-model:sku-infos="state.form.skuInfos"></q-sku-info-view>
            </n-tab-pane>
            <n-tab-pane tab="列表" name="list" display-directive="show">
              <q-table :data="state.form.skuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600">
                <template #buttons v-if="state.form.status == PurchaseBatchStatusEnum.Pending && state.action == ActionEnum.DETAIL && !state.form.relationType">
                  <q-button type="primary" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-apps-add-in-24-regular" @click="showAddItemForm">添加</q-button>
                  <q-button type="warning" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-draw-shape-24-regular" @click="showEditItemForm">修改</q-button>
                  <q-button type="danger" icon="fluent-delete-28-regular" @click="handleRemoveItem" :disabled="state.action == ActionEnum.DETAIL || (state.form.relationType ? true : false)">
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