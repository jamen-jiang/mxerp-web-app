<script lang="tsx" setup>
import RoleApi from '@/api/role';
import { $t } from '@/locales';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'SetRoleForm' });
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    roleId: undefined as number | undefined | null,
    roles: [] as Array<System.RoleResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  roleId: [{ type: 'number', required: true, message: '请选择角色', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '选择角色';
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 初始化 */
const init = async () => {
  await RoleApi.getBasicRoles().then(res => {
    state.roles = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      emits('save', state.roleId);
      closeDialog();
    }
  });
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
          <n-form-item label="角色" path="roleId">
            <q-select :options="state.roles" v-model:value="state.roleId" label-field="name" value-field="id" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
