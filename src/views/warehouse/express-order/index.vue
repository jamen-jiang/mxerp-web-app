<script lang="tsx" setup>
import { license } from '@/constants/license';
import ExpressOrderForm from './components/express-order-form.vue';
import ExpressOrderApi from '@/api/express-order';
import { $t } from '@/locales';
import { Columns } from '@/components/table/types';
import { exportXlsx } from '@/utils/xlsx.js';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'ExpressOrder' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.ExpressOrderDto, Warehouse.ExpressOrderRequest>({
  api: ExpressOrderApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      type: 'expand',
      width: 30,
      fixed: 'left',
      renderExpand: row => {
        return <QTable flexHeight={false} data={row.expressOrderItems} rowKey={(row: Warehouse.ExpressOrderItemDto) => row.id ?? 0} columns={itemColumns.value}></QTable>;
      },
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
      title: '快递单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'customerCode',
      title: '客户代码',
      width: 80,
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
  form: { uniqueValues: [], number: null, customerCode: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '快递单号',
    },
    {
      type: 'Text',
      field: 'customerCode',
      label: '客户代码',
    },
  ],
});
const itemColumns = ref<Columns<Warehouse.ExpressOrderItemDto>>([
  {
    key: 'key',
    title: () => $t('common.index'),
    align: 'center',
    width: 50,
    fixed: 'left',
    render: (_, index) => {
      return index + 1;
    },
  },
  {
    key: 'grid',
    title: '格口',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'orderNumber',
    title: '订单号',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'customerPONumber',
    title: '客户PO号',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'lensName',
    title: '镜种名称',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'qty',
    title: '数量',
    width: 100,
    align: 'center',
  },
]);
const expressOrderFormRef = ref();
const importFormRef = ref();
const importItemFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    ExpressOrderApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  expressOrderFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个快递单!');
      return;
    }
    expressOrderFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择快递单!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '快递单列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
const importItemExcel = async () => {
  importItemFormRef.value.openDialog();
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.ExpressOrder.System_ExpressOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.ExpressOrder.System_ExpressOrder_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.ExpressOrder.System_ExpressOrder_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" :licenses="license.ExpressOrder.System_ExpressOrder_Import" @click="importExcel">{{ $t('common.import') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" :licenses="license.ExpressOrder.System_ExpressOrder_ImportItem" @click="importItemExcel">{{ '导入项' }}</q-button>
      </template>
    </q-table>
    <ExpressOrderForm ref="expressOrderFormRef" @refresh="refresh"></ExpressOrderForm>
    <import-form ref="importFormRef" title="快递单导入" :import="ExpressOrderApi.import" @refresh="refresh"></import-form>
    <import-form ref="importItemFormRef" title="快递单项导入" :import="ExpressOrderApi.importItem" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
