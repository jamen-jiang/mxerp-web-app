<script lang="tsx" setup>
import CompanyApi from '@/api/company';
import DepartmentApi from '@/api/department';
import PostApi from '@/api/post';
import { toTree } from '@/utils/array';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'SetPostForm' });
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    companyId: undefined as number | undefined | null,
    departmentId: undefined as number | undefined | null,
    postId: undefined as number | undefined | null,
    posts: [] as Array<System.PostResponse>,
    companies: [] as Array<BasicData.CompanyResponse>,
    departments: [] as Array<System.DepartmentResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  postId: [{ type: 'number', required: true, message: '请选择岗位', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '选择岗位';
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 初始化 */
const init = async () => {
  await PostApi.getBasicPosts().then(res => {
    state.posts = res.data;
  });
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      emits('save', state.postId);
      closeDialog();
    }
  });
};
const companyChange = () => {
  state.departmentId = null;
  state.postId = null;
};
const departmentChange = () => {
  state.postId = null;
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">确认</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="公司">
            <q-select clearable :options="state.companies" v-model:value="state.companyId" label-field="name" value-field="id" @update:value="companyChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="部门">
            <n-tree-select
              clearable
              :options="toTree(state.departments.filter(x => x.companyId == state.companyId))"
              v-model:value="state.departmentId"
              default-expand-all
              @update:value="departmentChange"
              label-field="name"
              key-field="id"
              show-line
            ></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="岗位" path="postId">
            <q-select :options="state.posts.filter(x => x.departmentId == state.departmentId)" v-model:value="state.postId" label-field="name" value-field="id" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
