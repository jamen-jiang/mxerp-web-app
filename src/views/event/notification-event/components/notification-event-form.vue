<script lang="tsx" setup>
import NotificationEventApi from '@/api/notification-event';
import { FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore } from '@/store/modules/dictionary';
import { NotificationEventOrderTypeEnum } from '@/enums';
import DepartmentApi from '@/api/department';
import { toTree } from '@/utils/array';
defineOptions({ name: 'NotificationEventForm' });
const emits = defineEmits(['refresh']);
const dictionaryStore = useDictionaryStore();
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 700,
    },
    form: {} as Event.NotificationEventResponse,
    departments: [] as Array<System.DepartmentTreeResponse>,
    notificationEventOrderTypeDict: dictionaryStore.getItems('NotificationEventOrderTypeEnum'),
    orderStatusDict: [] as Array<Base.ComboBoxItem> | undefined,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  orderType: [{ required: true, message: '请输入通知类型', trigger: 'change' }],
  orderStatus: [{ required: true, message: '请输入通知状态', trigger: 'blur' }],
  subject: [{ required: true, message: '请输入标题', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  await init();
  if (id) {
    state.modal.title = '修改通知事件';
    await detail(id);
    setOrderStatus(state.form.orderType ?? '');
  } else {
    state.modal.title = '添加通知事件';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = toTree(res.data);
  });
};
const orderTypeChange = async (val: string) => {
  state.form.orderStatus = null;
  setOrderStatus(val);
};
const setOrderStatus = (val: string) => {
  if (val == NotificationEventOrderTypeEnum.BulkOrder) {
    state.orderStatusDict = dictionaryStore.getItems('BulkOrderStatusEnum');
  } else if (val == NotificationEventOrderTypeEnum.LeaveStockOrder) {
    state.orderStatusDict = dictionaryStore.getItems('LeaveStockOrderStatusEnum');
  }
  // else if (val == NotificationEventOrderTypeEnum.CustomizedOrder) {
  //   state.orderStatusDict = dictionaryStore.getItems('CustomizedOrderStatusEnum');
  // }
  else if (val == NotificationEventOrderTypeEnum.RetailOrder) {
    state.orderStatusDict = dictionaryStore.getItems('RetailOrderStatusEnum');
  } else {
    state.orderStatusDict = [];
  }
};
const detail = async (id: number) => {
  await NotificationEventApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await NotificationEventApi.modify(state.form);
      } else {
        await NotificationEventApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="订单类型" path="orderType">
            <q-select v-model:value="state.form.orderType" :options="state.notificationEventOrderTypeDict" @update:value="orderTypeChange" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="订单状态" path="orderStatus">
            <q-select v-model:value="state.form.orderStatus" :options="state.orderStatusDict" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="指定部门" path="to">
            <n-tree-select clearable v-model:value="state.form.departmentIds" :options="state.departments" label-field="name" key-field="id" multiple default-expand-all show-line></n-tree-select>
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="标题" path="subject">
            <n-input v-model:value="state.form.subject" placeholder="请输入标题" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="模版" path="template">
            <v-md-editor v-model="state.form.template" height="600px"></v-md-editor>
            <!-- <q-editor v-model:value="state.form.template"></q-editor> -->
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
