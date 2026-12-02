<script lang="tsx" setup>
import { AccessEnum, MasterEnum } from '@/enums';
import { toTree } from '@/utils/array';
import AppApi from '@/api/app';
import PrivilegeApi from '@/api/privilege';
import { options } from 'kolorist';
import { TreeOption } from 'naive-ui';
import { VNodeChild } from 'vue';
defineOptions({ name: 'Privilege' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 500,
      height: 600,
    },
    form: {} as System.PrivilegeSetRequest,
    apps: [] as Array<System.AppTreeResponse>,
    privileges: [] as Array<System.PrivilegeResponse>,
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = async (master: MasterEnum, id: number) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '设置权限';
  state.form.master = master;
  state.form.id = id;
  await initApps();
  await initPrivileges(master, id);
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const initApps = async () => {
  await AppApi.getBasicApps().then(res => {
    state.apps = toTree(res.data);
  });
};
const initPrivileges = async (master: MasterEnum, id: number) => {
  await PrivilegeApi.getPrivileges(master, id).then(res => {
    state.privileges = res.data;
    state.form.appIds = [];
    if (state.privileges) {
      for (let key in state.privileges) {
        let item = state.privileges[key];
        if (item.access == AccessEnum.App) {
          state.form.appIds.push(item.accessValue ?? 0);
        }
      }
    }
  });
};
const renderLabel = ({ option }: { option: TreeOption }): VNodeChild => {
  const app = option as unknown as System.AppResponse;
  return app.meta.title;
};
const save = async () => {
  //state.form.appIds = treeRef.value.getCheckedKeys();
  PrivilegeApi.changePrivileges(state.form).then(() => {
    window.$message?.success('权限设置成功!');
    emits('refresh');
    closeDialog();
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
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
    <n-tree :data="state.apps" v-model:checked-keys="state.form.appIds" key-field="id" :render-label="renderLabel" checkable multiple default-expand-all :selectable="false" show-line></n-tree>
  </q-modal>
</template>
<style lang="scss"></style>
