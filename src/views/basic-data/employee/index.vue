<script lang="tsx" setup>
import { license } from '@/constants/license';
import EmployeeForm from './components/employee-form.vue';
import EmployeeApi from '@/api/employee';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Employee' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.EmployeeDto, BasicData.EmployeeRequest>({
  api: EmployeeApi.query,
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
      key: 'number',
      title: '员工号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },

    {
      key: 'barCode',
      title: '员工条码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '姓名',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'departmentName',
      title: '所属部门',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.departmentName,
    },
    {
      key: 'gender',
      title: '性别',
      width: 100,
      align: 'center',
      render: row => (row.gender ? '女' : '男'),
    },
    {
      key: 'isEnable',
      title: '是否启用',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isEnable} disabled />;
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
  form: { uniqueValues: [], departmentId: null, name: null, number: null, barCode: null, isEnable: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '员工号',
    },
    {
      type: 'Text',
      field: 'barCode',
      label: '员工条码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '姓名',
    },
    {
      type: 'Radio',
      field: 'isEnable',
      label: '是否启用',
    },
  ],
});
const employeeFormRef = ref();
const importFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    EmployeeApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  employeeFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个员工!');
      return;
    }
    employeeFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择员工!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '员工列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Employee.System_Employee_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Employee.System_Employee_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Employee.System_Employee_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>

    <employee-form ref="employeeFormRef" @refresh="refresh"></employee-form>
    <import-form ref="importFormRef" title="员工导入" :export="EmployeeApi.exportTemplate" :import="EmployeeApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
