<script lang="tsx" setup>
import PostApi from '@/api/post';
import DepartmentApi from '@/api/department';
import SetRoleForm from '@/views/common/set-role-form.vue';
import { FormInst, FormRules } from 'naive-ui';
import { toTree } from '@/utils/array';
import RankApi from '@/api/rank';
import RoleApi from '@/api/role';
import CompanyApi from '@/api/company';
defineOptions({ name: 'PostForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 500,
    },
    form: { roleIds: [] } as System.PostResponse,
    companies: [] as Array<BasicData.CompanyResponse>,
    departments: [] as Array<System.DepartmentResponse>,
    ranks: [] as Array<System.RankTreeResponse>,
    roles: [] as Array<System.RoleResponse>,
  };
  return data;
};
const state = reactive(initData());
const setRoleFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  companyId: [{ type: 'number', required: true, message: '请选择公司部门', trigger: 'change' }],
  departmentId: [{ type: 'number', required: true, message: '请选择部门', trigger: 'change' }],
  name: [
    { required: true, message: '请输入岗位名称', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  rankId: [{ type: 'number', required: true, message: '请选择职称', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (companyId?: number, departmentId?: number, id?: number) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.form.companyId = companyId;
  state.form.departmentId = departmentId;
  if (id) {
    state.modal.title = '修改岗位';
    detail(id);
  } else {
    state.modal.title = '添加岗位';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = res.data;
  });
  await RankApi.getBasicRanks().then(res => {
    state.ranks = toTree(res.data);
  });
  await RoleApi.getBasicRoles().then(res => {
    state.roles = res.data;
  });
  // await window.$api.role.getRoles().then((res: any) => {
  //   roles.value = res.data;
  // });
};
const detail = (id: number) => {
  PostApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await PostApi.modify(state.form);
      } else {
        await PostApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
const companyChange = () => {
  state.form.departmentId = null;
};
const showSetRoleForm = () => {
  setRoleFormRef.value.openDialog();
};
const setRole = (roleId: number) => {
  if (state.form.roleIds?.findIndex(x => x == roleId) ?? -1 == -1) {
    state.form.roleIds?.push(roleId);
  }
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="公司" path="companyId">
            <q-select :options="state.companies" v-model:value="state.form.companyId" label-field="name" value-field="id" @update:value="companyChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="部门" path="departmentId">
            <n-tree-select
              clearable
              v-model:value="state.form.departmentId"
              :options="toTree(state.departments.filter(x => x.companyId == state.form.companyId))"
              label-field="name"
              key-field="id"
              default-expand-all
              show-line
            ></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="岗位名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入岗位名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="职称" path="rankId">
            <n-tree-select clearable v-model:value="state.form.rankId" :options="state.ranks" label-field="name" key-field="id" default-expand-all show-line></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="角色" path="roleIds">
            <q-select :show="false" :clearable="false" v-model:value="state.form.roleIds" :options="state.roles" label-field="name" value-field="id" multiple @click="showSetRoleForm"></q-select>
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
  <set-role-form ref="setRoleFormRef" @save="setRole"></set-role-form>
</template>

<style scoped lang="scss"></style>
