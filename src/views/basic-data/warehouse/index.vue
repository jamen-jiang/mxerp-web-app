<script lang="tsx" setup>
import WarehouseApi from '@/api/warehouse';
import { license } from '@/constants/license';
import WarehouseForm from './components/warehouse-form.vue';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Warehouse' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.WarehouseDto, BasicData.WarehouseRequest>({
  api: WarehouseApi.query,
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
      key: 'code',
      title: '仓库代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '仓库名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'address',
      title: '仓库地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'manageManName',
      title: '管理人',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'telephone',
      title: '联系电话',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isDefault',
      title: '是否默认',
      width: 100,
      align: 'center',
      render: row => {
        return <QSwitch value={row.isDefault} disabled />;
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
  form: { uniqueValues: [], code: null, name: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'code',
      label: '仓库代码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '仓库名称',
    },
  ],
});
const warehouseFormRef = ref();
const importFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    WarehouseApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  warehouseFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个仓库!');
      return;
    }
    warehouseFormRef.value.openDialog(ids[0]);
  });
};
const setDefault = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个仓库!');
      return;
    }
    WarehouseApi.setDefault(ids[0]).then(() => {
      window.$message?.success('默认仓库设置成功');
      refresh();
    });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择仓库!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '仓库列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Warehouse.System_Warehouse_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Warehouse.System_Warehouse_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="setDefault()">
          <template #trigger>
            <q-button type="error" icon="fluent-settings-48-regular" :licenses="license.Warehouse.System_Warehouse_SetDefault">设置默认仓库</q-button>
          </template>
          是否设置默认仓库?
        </n-popconfirm>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Warehouse.System_Warehouse_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <warehouse-form ref="warehouseFormRef" @refresh="refresh"></warehouse-form>
    <import-form ref="importFormRef" title="仓库导入" :export="WarehouseApi.exportTemplate" :import="WarehouseApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
