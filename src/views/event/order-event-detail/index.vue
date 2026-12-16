<script lang="tsx" setup>
import { license } from '@/constants/license';
import OrderEventItemForm from './components/order-event-item-form.vue';
import OrderEventApi from '@/api/order-event';
import { useRoute } from 'vue-router';
import { $t } from '@/locales';
import { useEnumStore, useTabStore } from '@/store/modules/index.js';
import { FormInst, FormRules } from 'naive-ui';
import { ActionEnum, OrderEventOrderTypeEnum } from '@/enums/index.js';
import DepartmentApi from '@/api/department.js';
import { toTree } from '@/utils/array';
import OrdereventItemForm from './components/order-event-item-form.vue';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'OrderEventDetail' });
const enumStore = useEnumStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: {} as Event.OrderEventDto,
    id: route.query.id as unknown as number,
    action: route.query.action as ActionEnum,
    departments: [] as Array<System.DepartmentTreeDto>,
    orderEventOrderTypeDict: enumStore.getItems('OrderEventOrderTypeEnum'),
    orderStatusDict: [] as Array<Base.ComboBoxItem> | undefined,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Event.OrderEventItemDto, Base.PagedResultRequestDto>({
  rowKey: row => row.id ?? 0,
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
      key: 'companyCodes',
      title: '公司代码',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render(row) {
        return row.companies?.map(c => c.code).join(',');
      },
    },
    {
      key: 'to',
      title: '指定收件人',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cc',
      title: '指定抄送人',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
    {
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center',
    },
    {
      key: 'creationTime',
      title: () => $t('Common.CreationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'lastModifier',
      title: () => $t('Common.LastModifier'),
      width: 100,
      align: 'center',
    },
    {
      key: 'lastModificationTime',
      title: () => $t('Common.LastModificationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.lastModificationTime),
    },
  ],
});
const detailFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  orderType: [{ required: true, message: '请选择订单类型', trigger: 'change' }],
  orderStatus: [{ required: true, message: '请选择订单状态', trigger: 'change' }],
  subject: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  template: [{ required: true, message: '请输入模版', trigger: 'blur' }],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = toTree(res.data);
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await OrderEventApi.detail(state.id).then(res => {
    state.form = res.data;
    if (state.form.orderType) {
      setOrderStatus(state.form.orderType);
    }
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const orderTypeChange = async (val: string) => {
  state.form.orderStatus = null;
  setOrderStatus(val);
};
const setOrderStatus = (val: string) => {
  if (val == OrderEventOrderTypeEnum.BulkOrder) {
    state.orderStatusDict = enumStore.getItems('BulkOrderStatusEnum');
  } else if (val == OrderEventOrderTypeEnum.EndProductLeaveStockOrder) {
    state.orderStatusDict = enumStore.getItems('LeaveStockOrderStatusEnum');
  } else if (val == OrderEventOrderTypeEnum.RetailOrder) {
    state.orderStatusDict = enumStore.getItems('RetailOrderStatusEnum');
  } else {
    state.orderStatusDict = [];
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
      await OrderEventApi.add(state.form);
      window.$message?.success('保存成功!');
      await tabStore.removeActiveTab();
    }
  });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await OrderEventApi.modify(state.form);
      window.$message?.success('保存成功!');
      state.action = ActionEnum.DETAIL;
      await detail();
    }
  });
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
  const row = state.form.orderEventItems?.find(x => x.id == form.value.uniqueValues[0]);
  detailFormRef.value.openDialog(row);
};
const handleSaveItem = async (model: Event.OrderEventItemDto) => {
  if (!state.form.orderEventItems) state.form.orderEventItems = [];
  if (state.form.orderEventItems.indexOf(model) == -1) {
    state.form.orderEventItems.push(model);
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
    let index = state.form.orderEventItems?.findIndex(x => x.id == key) ?? -1;
    if (index != -1) {
      state.form.orderEventItems?.splice(index, 1);
    }
  });
};
onMounted(async () => {
  await detail();
  await init();
});
</script>

<template>
  <q-view is-scroll>
    <template #buttons>
      <n-popconfirm v-if="state.action != ActionEnum.DETAIL" @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.OrderEvent.System_OrderEvent_Modify, license.OrderEvent.System_OrderEvent_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button v-if="state.action == ActionEnum.DETAIL" type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.OrderEvent.System_OrderEvent_Modify" @click="edit">修改</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10">
        <n-gi :span="8">
          <n-form-item label="订单类型" path="orderType">
            <q-select v-model:value="state.form.orderType" :options="state.orderEventOrderTypeDict" @update:value="orderTypeChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="订单状态" path="orderStatus">
            <q-select v-model:value="state.form.orderStatus" :options="state.orderStatusDict" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="指定部门" path="to">
            <n-tree-select clearable v-model:value="state.form.departmentIds" :options="state.departments" label-field="name" key-field="id" multiple default-expand-all show-line></n-tree-select>
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="收件人(多个以 ; 隔开)" path="to">
            <n-input v-model:value="state.form.to" type="textarea" placeholder="请输入收件人" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="抄送人(多个以 ; 隔开)" path="cc">
            <n-input v-model:value="state.form.cc" type="textarea" placeholder="请输入抄送人" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="标题" path="subject">
            <n-input v-model:value="state.form.subject" placeholder="请输入标题" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="模版" path="template">
            <v-md-editor v-model="state.form.template" height="400px"></v-md-editor>
            <!-- <q-editor v-model:value="state.form.template"></q-editor> -->
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <q-table :row-key="rowKey" :data="state.form.orderEventItems" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :flex-height="false">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" @click="showAddItemForm" :disabled="state.action == ActionEnum.DETAIL">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" @click="showEditItemForm" :disabled="state.action == ActionEnum.DETAIL">{{ $t('common.modify') }}</q-button>
        <q-button type="danger" icon="fluent-delete-28-regular" @click="handleRemoveItem" :disabled="state.action == ActionEnum.DETAIL">{{ $t('common.delete') }}</q-button>
      </template>
    </q-table>
    <OrdereventItemForm ref="detailFormRef" @save="handleSaveItem"></OrdereventItemForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
