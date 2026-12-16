<script lang="tsx" setup>
import ExternalOrderLogApi from '@/api/external-order-log';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import { useEnumStore, useRefStore } from '@/store/modules';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
defineOptions({ name: 'ExternalOrderLog' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    externalOrderLogTypeDict: enumStore.getItems('ExternalOrderLogTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<LogCenter.ExternalOrderLogDto, LogCenter.ExternalOrderLogRequest>({
  api: ExternalOrderLogApi.query,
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
      key: 'isSuccess',
      title: '是否成功',
      width: 100,
      align: 'center',
      render: row => {
        return <QSwitch value={row.isSuccess} disabled />;
      },
    },
    {
      key: 'type',
      title: '类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`ExternalOrderLogTypeEnum.${row.type}`);
      },
    },
    {
      key: 'userName',
      title: '用户名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'startedTime',
      title: '开始时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.startedTime),
    },
    {
      key: 'endedTime',
      title: '结束时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.endedTime),
    },
    {
      key: 'elapsedMilliseconds',
      title: '耗时(毫秒)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'hkNumber',
      title: '香港流水号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'documentaryBarCode',
      title: '跟单条码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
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
      key: 'errorMessage',
      title: '错误信息',
      width: 600,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      // render: row => {
      //   if (row.errorMessage) {
      //     return h(
      //       QButton,
      //       {
      //         type: 'primary',
      //         onClick: () => show(row, 'errorMessage'),
      //       },
      //       {
      //         default: () => $t('common.show'),
      //       }
      //     );
      //   }
      // },
    },
    {
      key: 'orderRef',
      title: '公司订单编号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'customerSerialNumber',
      title: '客户流水号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'request',
      title: '请求数据',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.request) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row, 'request')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
    {
      key: 'response',
      title: '返回数据',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.response) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row, 'response')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
    {
      key: 'exception',
      title: '异常信息',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.exception) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row, 'exception')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
    {
      key: 'ip',
      title: 'IP地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'userAgent',
      title: '客户端',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'browser',
      title: '浏览器',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'os',
      title: '操作系统',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'apiUrl',
      title: '接口地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'apiMethod',
      title: '接口提交方法',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
  ],
  form: {
    type: null,
    userName: null,
    uniqueValues: [],
    hkNumber: null,
    documentaryBarCode: null,
    customerOrderNumber: null,
    customerPONumber: null,
    orderRef: null,
    customerSerialNumber: null,
    startedTime: prevMonthDate(3),
    endedTime: endOfDay(),
    isSuccess: null,
  },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'type',
      label: '类型',
      componentProps() {
        return {
          options: state.externalOrderLogTypeDict,
          renderLabel: (option: Base.ComboBoxItem) => $t(`ExternalOrderLogTypeEnum.${option.value}`),
        };
      },
    },
    {
      type: 'Text',
      field: 'hkNumber',
      label: '香港流水号',
    },
    {
      type: 'Text',
      field: 'documentaryBarCode',
      label: '跟单条码',
    },
    {
      type: 'Text',
      field: 'customerOrderNumber',
      label: '客户单号',
    },
    {
      type: 'Text',
      field: 'customerPONumber',
      label: '客户PO号',
    },
    {
      type: 'Text',
      field: 'orderRef',
      label: '公司订单编号',
    },
    {
      type: 'Text',
      field: 'customerSerialNumber',
      label: '客户流水号',
    },
    {
      type: 'Text',
      field: 'userName',
      label: '用户名',
    },
    {
      type: 'DatePicker',
      field: ['startedTime', 'endedTime'],
      label: '操作时间',
    },
    {
      type: 'Radio',
      field: 'isSuccess',
      label: '是否成功',
    },
  ],
});
const show = async (row: LogCenter.ExternalOrderLogDto, key: string) => {
  useRefStore().textViewRef.openDialog(row[key as keyof typeof row]);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '外部订单日志列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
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

<style scoped lang="scss">
.el-tree {
  width: 180px;
}
</style>
