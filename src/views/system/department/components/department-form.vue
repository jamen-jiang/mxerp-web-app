<script lang="tsx" setup>
import DepartmentApi from '@/api/department';
import { FormInst, FormRules } from 'naive-ui';
import { useEnumStore } from '@/store/modules';
import CompanyApi from '@/api/company';
import { toTree } from '@/utils/array';
defineOptions({ name: 'DepartmentForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: {} as System.DepartmentResponse,
    companies: [] as Array<BasicData.CompanyResponse>,
    departments: [] as Array<System.DepartmentResponse>,
  };
  return data;
};
const enumStore = useEnumStore();
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  companyId: [{ type: 'number', required: true, message: '请选择公司', trigger: 'change' }],
  code: [
    { required: true, message: '请输入部门代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  numberCode: [{ max: 50, message: '不能多于50个字符', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (companyId?: number, parentId?: number, id?: number) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.form.companyId = companyId;
  state.form.parentId = parentId;
  if (id) {
    state.modal.title = '修改部门';
    await detail(id);
  } else {
    state.modal.title = '添加部门';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 初始化 */
const init = async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = res.data;
  });
};
const detail = async (id: number) => {
  await DepartmentApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await DepartmentApi.modify(state.form);
      } else {
        await DepartmentApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
const companyChange = () => {
  state.form.parentId = null;
};
// 暴露变量
defineExpose({
  openDialog,
});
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
        <n-gi :span="12">
          <n-form-item label="公司" path="companyId">
            <q-select :options="state.companies" v-model:value="state.form.companyId" label-field="name" value-field="id" @update:value="companyChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="上级部门" path="parentId">
            <n-tree-select
              clearable
              v-model:value="state.form.parentId"
              :options="toTree(state.departments.filter(x => x.companyId == state.form.companyId))"
              label-field="name"
              key-field="id"
              default-expand-all
              show-line
            ></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="部门代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入部门代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="部门名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入部门名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="数字代码" path="numberCode">
            <n-input v-model:value="state.form.numberCode" placeholder="请输入数字代码" />
          </n-form-item>
        </n-gi>

        <n-gi :span="12">
          <n-form-item label="电话号码" path="telephone">
            <n-input v-model:value="state.form.telephone" placeholder="请输入电话号码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="传真号码" path="fax">
            <n-input v-model:value="state.form.fax" placeholder="请输入电话号码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="邮箱地址" path="email">
            <n-input v-model:value="state.form.email" placeholder="请输入邮箱地址" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="排序" path="sort">
            <n-input-number v-model:value="state.form.sort" :min="1" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="地址" path="address">
            <n-input v-model:value="state.form.address" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
