<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import DepartmentApi from '@/api/department';
import { ActionEnum } from '@/enums';
import { toTree } from '@/utils/array';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'OrderEventItemForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 500,
      height: 400,
    },
    action: ActionEnum.ADD,
    form: {} as Event.OrderEventItemDto,
    departments: [] as Array<System.DepartmentTreeDto>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const id = ref(-1);
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  customerGroupIds: [{ type: 'array', required: true, message: '请选择客户组', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (model?: Event.OrderEventItemDto) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (model) {
    state.modal.title = '修改';
    state.form = model;
    state.form.customerGroupIds =
      model.customerGroupIds ?? model.companies?.map(x => x.id).filter((id): id is number => id != null) ?? [];
    state.action = ActionEnum.EDIT;
  } else {
    state.modal.title = '添加';
    state.form.id = id.value;
    id.value--;
  }
  await init();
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
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      emits('save', state.form);
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="120px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="客户组" path="customerGroupIds">
            <q-select
              multiple
              :options="state.customerGroups"
              v-model:value="state.form.customerGroupIds"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.CustomerGroupDto) => `${option.code}`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="收件人(多个以 ; 隔开)" path="to">
            <n-input v-model:value="state.form.to" type="textarea" placeholder="请输入收件人" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="抄送人(多个以 ; 隔开)" path="cc">
            <n-input v-model:value="state.form.cc" type="textarea" placeholder="请输入抄送人" />
          </n-form-item>
        </n-gi>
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
