<script lang="tsx" setup>
import CompanyApi from '@/api/company';
import DepartmentApi from '@/api/department';
import { license } from '@/constants/license';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
import { exportXlsx } from '@/utils/xlsx.js';
import DepartmentTree from '@/views/common/department-tree.vue';
import { NFlex } from 'naive-ui';
import DepartmentForm from './components/department-form.vue';
defineOptions({ name: 'Department' });
const initData = () => {
  let data = {
    companies: [] as Array<BasicData.CompanyDto>,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form, updateForm } = useTable<System.DepartmentDto, System.DepartmentRequest>({
  api: DepartmentApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      multiple: false,
      width: 30,
      fixed: 'left',
    },
    {
      key: 'code',
      title: '部门代码',
      width: 250,
      align: 'left',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'name',
      title: '部门名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'numberCode',
      title: '数字代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'companyName',
      title: '公司',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render(row) {
        return row.companyName;
      },
    },
    {
      key: 'parentName',
      title: '父级部门',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },

    {
      key: 'telephone',
      title: '电话号码',
      width: 150,
      align: 'center',
    },
    {
      key: 'fax',
      title: '传真号码',
      width: 150,
      align: 'center',
    },
    {
      key: 'email',
      title: '邮箱',
      width: 200,
      align: 'center',
    },
    {
      key: 'sort',
      title: '排序',
      width: 100,
      align: 'center',
    },
    {
      key: 'address',
      title: '地址',
      width: 250,
      align: 'center',
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 250,
      align: 'center',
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
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 110,
      align: 'center',
      fixed: 'right',
      render: row => {
        return (
          <NFlex>
            <QButton type="primary" size="tiny" licenses={license.Department.System_Department_Add} onClick={() => add(row.companyId, row.id)}>
              {$t('common.add')}
            </QButton>
            <QButton type="warning" size="tiny" licenses={license.Department.System_Department_Modify} onClick={() => edit(row.companyId, row.parentId, row.id)}>
              {$t('common.modify')}
            </QButton>
          </NFlex>
        );
      },
    },
  ],
  form: { uniqueValues: [], companyId: null },
});
const departmentFormRef = ref();
const importFormRef = ref();
const init = async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
};
const handleNodeClick = (companyId?: number, departmentId?: number) => {
  updateForm({ companyId: companyId, parentId: departmentId });
  refresh();
};
const remove = async () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择部门!');
    return;
  }
  await DepartmentApi.remove(form.value.uniqueValues[0] as number).then(() => {
    window.$message?.success('删除成功');
    refresh();
  });
};
const add = (companyId?: number | null, parentId?: number | null) => {
  departmentFormRef.value.openDialog(companyId ?? form.value.companyId, parentId ?? form.value.parentId);
};
const edit = (companyId?: number | null, parentId?: number | null, id?: number | null) => {
  const value = id || (form.value.uniqueValues.length > 0 ? form.value.uniqueValues[0] : undefined);
  if (!value) {
    window.$message?.error('请选择部门!');
    return;
  }
  departmentFormRef.value.openDialog(companyId ?? form.value.companyId, parentId ?? form.value.parentId, value);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '部门列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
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
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" v-model:checked-row-keys="form.uniqueValues" tree virtual-scroll :scroll-x="2320">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Department.System_Department_Add" @click="add()">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Department.System_Department_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Department.System_Department_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <department-form ref="departmentFormRef" @refresh="refresh"></department-form>
    <import-form ref="importFormRef" title="部门导入" :export="DepartmentApi.exportTemplate" :import="DepartmentApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
