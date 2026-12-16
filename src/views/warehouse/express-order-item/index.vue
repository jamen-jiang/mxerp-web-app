<script lang="tsx" setup>
import ExpressOrderItemApi from '@/api/express-order-item';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'ExpressOrder' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.ExpressOrderItemDto, Warehouse.ExpressOrderItemRequest>({
  api: ExpressOrderItemApi.query,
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
  form: {
    uniqueValues: [],
    number: null,
    customerCode: null,
    grid: null,
    orderNumber: null,
    customerPONumber: null,
    lensName: null,
  },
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
    {
      type: 'Text',
      field: 'grid',
      label: '格口',
    },
    {
      type: 'Text',
      field: 'orderNumber',
      label: '订单号',
    },
    {
      type: 'Text',
      field: 'customerPONumber',
      label: '客户PO号',
    },
    {
      type: 'Text',
      field: 'lensName',
      label: '镜种名称',
    },
  ],
});
const exportExcel = async () => {
  exportXlsx({ fileName: '快递单项列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
