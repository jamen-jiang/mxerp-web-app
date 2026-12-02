<script lang="tsx" setup>
import UserApi from '@/api/user';
import DepartmentApi from '@/api/department';
import SetRoleForm from '@/views/common/set-role-form.vue';
import SetPostForm from './set-post-form.vue';
import { FormInst, FormRules } from 'naive-ui';
import PostApi from '@/api/post';
import CompanyApi from '@/api/company';
import RoleApi from '@/api/role';
defineOptions({ name: 'UserForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: { postIds: [], roleIds: [] } as System.UserResponse,
    roles: [] as Array<System.RoleResponse>,
    companies: [] as Array<BasicData.CompanyResponse>,
    departments: [] as Array<System.DepartmentResponse>,
    posts: [] as Array<System.PostResponse>,
  };
  return data;
};
const state = reactive(initData());
const setRoleFormRef = ref();
const setPostFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  postIds: [{ type: 'array', required: true, message: '请选择岗位' }],
  name: [
    { required: true, message: '请输入用户名称', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  userName: [
    { required: true, message: '请输入用户账号', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  email: [
    {
      pattern: /^([a-zA-Z]|[0-9])(\w|\-)+@[a-zA-Z0-9]+\.([a-zA-Z]{2,4})$/,
      message: '请输入正确格式的邮箱',
      trigger: ['input', 'blur'],
    },
  ],
});
// 打开弹窗
const openDialog = async (id?: number) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改用户';
    await detail(id);
  } else {
    state.modal.title = '添加用户';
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
  await PostApi.getBasicPosts().then(res => {
    state.posts = res.data;
  });
  await RoleApi.getBasicRoles().then(res => {
    state.roles = res.data;
  });
};
const detail = async (id: number) => {
  await UserApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await UserApi.modify(state.form);
      } else {
        await UserApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
const showSetRoleForm = () => {
  setRoleFormRef.value.openDialog();
};
const showSetPostForm = () => {
  setPostFormRef.value.openDialog();
};
const setRole = (roleId: number) => {
  if (state.form.roleIds?.findIndex(x => x == roleId) ?? -1 == -1) {
    state.form.roleIds?.push(roleId);
  }
};
const setPost = (postId: number) => {
  if (state.form.postIds?.findIndex(x => x == postId) ?? -1 == -1) {
    state.form.postIds?.push(postId);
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="用户账号" path="userName">
            <n-input v-model:value="state.form.userName" placeholder="请输入用户账号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="用户密码" path="password">
            <n-input v-model:value="state.form.password" placeholder="请输入用户密码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="用户名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入用户名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="邮箱" path="email">
            <n-input v-model:value="state.form.email" placeholder="请输入邮箱" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="岗位" path="postIds">
            <q-select
              :show="false"
              v-model:value="state.form.postIds"
              :options="state.posts"
              label-field="name"
              value-field="id"
              multiple
              @click="showSetPostForm"
              :render-label="(option: System.PostResponse) => `${option.companyName}-${option.departmentName}-${option.name}`"
            ></q-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="角色" path="roleIds">
            <q-select :clearable="false" v-model:value="state.form.roleIds" :options="state.roles" label-field="name" value-field="id" multiple></q-select>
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
  <set-post-form ref="setPostFormRef" @save="setPost"></set-post-form>
</template>

<style scoped lang="scss"></style>
