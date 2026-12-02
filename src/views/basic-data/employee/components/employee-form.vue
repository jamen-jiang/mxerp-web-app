<script lang="tsx" setup>
import EmployeeApi from '@/api/employee';
import { FormInst, FormRules } from 'naive-ui';
import DepartmentApi from '@/api/department';
import { toTree } from '@/utils/array';
defineOptions({ name: 'EmployeeForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: { isEnable: true } as BasicData.EmployeeResponse,
    departments: [] as Array<System.DepartmentTreeResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  departmentId: [{ type: 'number', required: true, message: '请选择部门', trigger: 'change' }],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  number: [
    { required: true, message: '请输入员工号', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  barCode: [
    { required: true, message: '请输入员工条码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  await init();
  if (id) {
    state.modal.title = '修改员工';
    detail(id);
  } else {
    state.modal.title = '添加员工';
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
const detail = (id: number) => {
  EmployeeApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await EmployeeApi.modify(state.form);
      } else {
        await EmployeeApi.add(state.form);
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="员工号" path="number">
            <n-input v-model:value="state.form.number" placeholder="请输入员工号" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="员工条码" path="barCode">
            <n-input v-model:value="state.form.barCode" placeholder="请输入员工条码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="员工姓名" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入员工姓名" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="部门" path="departmentId">
            <n-tree-select clearable v-model:value="state.form.departmentId" :options="state.departments" label-field="name" key-field="id" default-expand-all show-line></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="性别" path="gender">
            <q-switch v-model:value="state.form.gender">
              <template #checked>女</template>
              <template #unchecked>男</template>
            </q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="是否启用" path="isEnable">
            <q-switch v-model:value="state.form.isEnable"></q-switch>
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
