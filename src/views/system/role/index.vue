<script lang="tsx" setup>
import { license } from '@/constants/license';
import RoleForm from './components/role-form.vue';
import Privilege from '@/views/system/privilege/index.vue';
import { MasterEnum } from '@/enums';
import RoleApi from '@/api/role';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Role' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<System.RoleDto, System.RoleRequest>({
  api: RoleApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'name',
      title: '角色名称',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center',
    },
    {
      key: 'creationTime',
      title: () => $t('Common.CreationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'lastModifier',
      title: () => $t('Common.LastModifier'),
      width: 100,
      align: 'center',
    },
    {
      key: 'lastModificationTime',
      title: () => $t('Common.LastModificationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.lastModificationTime),
    },
  ],
  form: { uniqueValues: [], name: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'name',
      label: '角色名称',
    },
  ],
});
const roleFormRef = ref();
const privilegeRef = ref();
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    RoleApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  roleFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个角色!');
      return;
    }
    roleFormRef.value.openDialog(ids[0]);
  });
};
const setPrivilege = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个角色!');
      return;
    }
    privilegeRef.value.openDialog(MasterEnum.Role, ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择角色!');
      return undefined;
    }
  }
  callBack(ids);
};
</script>

<template>
  <q-view class="role">
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Role.System_Role_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Role.System_Role_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <q-button type="error" icon="fluent:shield-lock-48-filled" @click="setPrivilege()">设置权限</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Role.System_Role_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
    <role-form ref="roleFormRef" @refresh="refresh"></role-form>
    <privilege ref="privilegeRef" @refresh="refresh"></privilege>
  </q-view>
</template>

<style scoped lang="scss"></style>
