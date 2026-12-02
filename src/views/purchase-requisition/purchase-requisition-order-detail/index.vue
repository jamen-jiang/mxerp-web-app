<script lang="tsx" setup>
import DetailForm from './components/detail-form.vue';
import { ActionEnum, AttributeScopeEnum, ProductTypeEnum, PurchaseRequisitionOrderStatusEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { DataTableCreateSummary, FormInst, FormRules } from 'naive-ui';
import { useAttributeStore, useAuthStore, useTabStore } from '@/store/modules';
import { $t } from '@/locales';
import PurchaseRequisitionOrderApi from '@/api/purchase-requisition-order';
import { useRouterPush } from '@/hooks/common/router';
import DepartmentApi from '@/api/department';
import dayjs from 'dayjs';
import CompanyApi from '@/api/company';
import { toTree } from '@/utils/array';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'PurchaseRequisitionOrderDetail' });
const route = useRoute();
const tabStore = useTabStore();
const authStore = useAuthStore();
const attributeStore = useAttributeStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: {
      status: PurchaseRequisitionOrderStatusEnum.Pending,
      purchaseRequisitionOrderItems: [],
    } as PurchaseRequisition.PurchaseRequisitionOrderResponse,
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
    companies: [] as Array<BasicData.CompanyResponse>,
    departments: [] as Array<System.DepartmentResponse>,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<PurchaseRequisition.PurchaseRequisitionOrderItemResponse, Base.PageRequest>({
  rowKey: row => row.skuId ?? 0,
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
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'weeklyUsage',
      title: '周用量',
      width: 100,
      align: 'center',
    },
    {
      key: 'currentQty',
      title: '现有库存',
      width: 100,
      align: 'center',
    },
    {
      key: 'purpose',
      title: '用途',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.purpose,
    },
    {
      key: 'mustDeliveryOn',
      title: '要求交期',
      width: 160,
      align: 'center',
      render: row => {
        return dayjs(row.mustDeliveryOn).format('YYYY-MM-DD');
      },
    },
    {
      key: 'deliveryAddress',
      title: '交货地点',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.deliveryAddress,
    },
    {
      key: 'deliveryOn',
      title: '预计交期',
      width: 160,
      align: 'center',
      render: row => {
        return dayjs(row.deliveryOn).format('YYYY-MM-DD');
      },
    },
    {
      key: 'isFirst',
      title: '是否首次采购',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isFirst} disabled />;
      },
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
          .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == ProductTypeEnum.Accessory)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .forEach(item => {
            let value = row.spuAttributes ? (row.spuAttributes[item.code!] ?? '') : '';
            if (value && value instanceof Array) {
              value = value.join(',');
            }
            content.push(`${item.name}: ${value}`);
          });
        return content.join('  ');
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
  ],
});
const summaryColumns: DataTableCreateSummary<PurchaseRequisition.PurchaseRequisitionOrderItemResponse> = (pageData: Array<PurchaseRequisition.PurchaseRequisitionOrderItemResponse>) => {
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
  // price: [{ type: 'number', required: true, message: '请输入价格', trigger: 'blur' }],
  // code: [
  //   { required: true, message: '请输入销售镜种代码', trigger: 'blur' },
  //   { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  // ],
  // name: [
  //   { required: true, message: '请输入销售镜种名称', trigger: 'blur' },
  //   { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  // ],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data.filter(x => (authStore.userInfo.companyIds?.indexOf(x.id ?? 0) ?? -1) != -1);
  });
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = res.data.filter(x => (authStore.userInfo.departmentIds?.indexOf(x.id ?? 0) ?? -1) != -1);
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await PurchaseRequisitionOrderApi.detail(state.id).then(res => {
    state.form = res.data;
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
  emitter.emit('purchase-requisition-order-change');
};
const add = async () => {
  if (!ruleFormRef.value) return;
  try {
    await ruleFormRef.value.validate();
  } catch {
    return;
  }
  const { data } = await PurchaseRequisitionOrderApi.add(state.form);
  window.$message?.success('保存成功!');
  await tabStore.removeActiveTab();
  routerPush({ name: 'purchase-requisition_purchase-requisition-order-detail', query: { title: `申购单详情${data.number}`, id: data.id, action: ActionEnum.DETAIL } });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  try {
    await ruleFormRef.value.validate();
  } catch {
    return;
  }
  await PurchaseRequisitionOrderApi.modify(state.form);
  window.$message?.success('保存成功!');
  state.action = ActionEnum.DETAIL;
  await detail();
};
const showAddItemForm = () => {
  detailFormRef.value.openDialog();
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
  const row = state.form.purchaseRequisitionOrderItems.find(x => x.skuId == form.value.uniqueValues[0]);
  detailFormRef.value.openDialog(row);
};
const handleSaveItem = async (model: PurchaseRequisition.PurchaseRequisitionOrderItemResponse) => {
  if (!state.form.purchaseRequisitionOrderItems) state.form.purchaseRequisitionOrderItems = [];
  if (state.form.purchaseRequisitionOrderItems.indexOf(model) == -1) {
    if (state.form.purchaseRequisitionOrderItems.find(item => item.skuId == model.skuId)) {
      window.$message?.error('对应Sku已存在!');
      return;
    }
    state.form.purchaseRequisitionOrderItems.push(model);
  }
  form.value.uniqueValues = [];
  detailFormRef.value.closeDialog();
};
const handleRemoveItem = async () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择Sku!');
    return;
  }
  form.value.uniqueValues.forEach(key => {
    let index = state.form.purchaseRequisitionOrderItems?.findIndex(item => item.skuId == key) ?? -1;
    if (index != -1) {
      state.form.purchaseRequisitionOrderItems?.splice(index, 1);
    }
  });
};
const companyChange = (val?: number | null) => {
  state.form.departmentId = null;
  state.form.departmentCode = null;
  state.form.departmentName = null;
};
onMounted(async () => {
  await init();
  await detail();
});
</script>

<template>
  <q-view is-scroll :work="state.form.work">
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button
            type="primary"
            icon="fluent-save-28-regular"
            :licenses="[license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Modify, license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Add]"
          >
            保存
          </q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button
        type="warning"
        icon="fluent-draw-shape-24-regular"
        :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Modify"
        @click="edit"
        v-if="state.form.status == PurchaseRequisitionOrderStatusEnum.Pending && state.action == ActionEnum.DETAIL"
      >
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="申购单号" path="number">
            <n-input v-model:value="state.form.number" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="流水号" path="serialNumber">
            <n-input v-model:value="state.form.serialNumber" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申购公司">
            <n-select clearable v-model:value="state.form.companyId" :options="state.companies" label-field="name" value-field="id" placeholder="请选择申购公司" @update-value="companyChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申购部门" path="departmentId">
            <n-tree-select
              clearable
              v-model:value="state.form.departmentId"
              :options="toTree(state.departments.filter(x => x.companyId == state.form.companyId))"
              default-expand-all
              label-field="name"
              key-field="id"
              placeholder="请选择申购部门"
              show-line
            ></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态" path="status">
            <n-input :value="$t(`PurchaseRequisitionOrderStatusEnum.${state.form.status}`)" disabled placeholder="" />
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
            <n-input v-model:value="state.form.remark" placeholder="请输入备注" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <q-table
            :data="state.form.purchaseRequisitionOrderItems"
            :columns="tableColumns"
            :row-key="rowKey"
            v-model:checked-row-keys="form.uniqueValues"
            :summary="summaryColumns"
            :flex-height="false"
          >
            <template #buttons>
              <q-button type="primary" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-apps-add-in-24-regular" @click="showAddItemForm">添加</q-button>
              <q-button type="warning" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-draw-shape-24-regular" @click="showEditItemForm">修改</q-button>
              <q-button type="danger" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-delete-28-regular" @click="handleRemoveItem">删除</q-button>
            </template>
          </q-table>
        </n-gi>
      </n-grid>
    </n-form>
    <detail-form ref="detailFormRef" @save="handleSaveItem"></detail-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
