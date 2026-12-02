<script lang="tsx" setup>
import RetailOrderWorkStepApi from '@/api/retail-order-work-step';
import DepartmentApi from '@/api/department';
import { toTree } from '@/utils/array';
import { FormInst, FormRules } from 'naive-ui';
import { useEnumStore } from '@/store/modules';
import { $t } from '@/locales';
defineOptions({ name: 'RetailOrderWorkStepForm' });
const enumStore = useEnumStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: {} as BasicData.RetailOrderWorkStepResponse,
    workSteps: [] as Array<BasicData.RetailOrderWorkStepResponse>,
    departments: [] as Array<System.DepartmentTreeResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  departmentId: [{ type: 'number', required: true, message: '请选择部门', trigger: 'change' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  code: [
    { required: true, message: '请输入代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改散镜订单工作步骤';
    detail(id);
  } else {
    state.modal.title = '添加散镜订单工作步骤';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const init = async () => {
  await RetailOrderWorkStepApi.getBasicRetailOrderWorkSteps().then(res => {
    state.workSteps = res.data.filter(x => x.id != state.form.id);
  });
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = toTree(res.data);
  });
};
const detail = (id: number) => {
  RetailOrderWorkStepApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await RetailOrderWorkStepApi.modify(state.form);
      } else {
        await RetailOrderWorkStepApi.add(state.form);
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
          <n-form-item label="序列" path="sequence">
            <n-input-number disabled :value="state.form.sequence" placeholder="请输入序列" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="部门" path="departmentId">
            <n-tree-select clearable v-model:value="state.form.departmentId" :options="state.departments" label-field="name" key-field="id" default-expand-all show-line></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入代码" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="上一个工作步骤">
            <q-select
              :options="state.workSteps"
              v-model:value="state.form.prevSequence"
              label-field="name"
              value-field="sequence"
              :render-label="(option: BasicData.RetailOrderWorkStepResponse) => `${option.sequence}.${option.name}`"
            />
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
