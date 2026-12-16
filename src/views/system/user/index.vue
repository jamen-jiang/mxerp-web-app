<script lang="tsx" setup>
import UserForm from './components/user-form.vue';
import DepartmentTree from '@/views/common/department-tree.vue';
import { license } from '@/constants/license';
import UserApi from '@/api/user';
import { $t } from '@/locales';
import RankApi from '@/api/rank';
import CompanyApi from '@/api/company';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'User' });
const initData = () => {
  let data = {
    companies: [] as Array<BasicData.CompanyDto>,
    ranks: [] as Array<System.PostDto> | undefined | null,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form, updateForm } = useTable<System.UserDto, System.UserRequest>({
  api: UserApi.query,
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
      fixed: 'left',
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'name',
      title: '用户名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'userName',
      title: '用户账号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'password',
      title: '用户密码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'email',
      title: '邮箱',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'postName',
      title: '岗位',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render(row) {
        return row.posts?.map(x => x.companyName + '-' + x.departmentName + '-' + x.name)?.join(',');
      },
    },
    {
      key: 'roleNames',
      title: '角色',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render(row) {
        return row.roles?.map(x => x.name)?.join(',');
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 200,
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
  form: { uniqueValues: [], companyId: null, departmentId: null, postId: null, rankId: 0, name: null, userName: null, email: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'userName',
      label: '用户名',
    },
  ],
});
const userFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await RankApi.getBasicRanks().then(res => {
    state.ranks = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
};
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    UserApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const handleNodeClick = (companyId?: number, departmentId?: number) => {
  updateForm({ companyId: companyId, departmentId: departmentId, rankId: 0 });
  refresh();
};
const add = () => {
  userFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个用户!');
      return;
    }
    userFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择用户!');
      return undefined;
    }
  }
  callBack(ids);
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #left>
      <department-tree @node-click="handleNodeClick"></department-tree>
    </template>
    <template #tabs>
      <q-tabs type="card" v-model:value="form.rankId" is-number hasDefault @update:value="refresh">
        <n-tab v-for="item in state.ranks" :tab="item.name ?? undefined" :name="item.id ?? 0" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.User.System_User_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.User.System_User_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.User.System_User_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
    <user-form ref="userFormRef" @refresh="refresh"></user-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
