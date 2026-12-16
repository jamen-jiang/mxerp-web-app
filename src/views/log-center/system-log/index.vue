<script lang="tsx" setup>
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import SystemLogApi from '@/api/system-log';
import { useRefStore } from '@/store/modules';
import { $t } from '@/locales';
defineOptions({ name: 'SystemLog' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<LogCenter.SystemLogDto, LogCenter.SystemLogRequest>({
  api: SystemLogApi.query,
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
      key: 'level',
      title: '级别',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'timeStamp',
      title: '记录时间',
      width: 160,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => formatDateTime(row.timeStamp),
    },
    {
      key: 'message',
      title: '错误信息',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'exception',
      title: '异常信息',
      width: 500,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.message || row.exception) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row)}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
  ],
  form: { uniqueValues: [], level: null, timeStampStart: prevMonthDate(3), timeStampEnd: endOfDay() },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'level',
      label: '级别',
    },
    {
      type: 'DatePicker',
      field: ['timeStampStart', 'timeStampEnd'],
      label: '记录时间',
    },
  ],
});
const show = (row: LogCenter.SystemLogDto) => {
  let str = '';
  if (row.message) {
    str += `错误信息:<br>${row.message}<br><br>`;
  }
  if (row.exception) {
    str += `异常信息:<br>${row.exception}`;
  }
  useRefStore().textViewRef.openDialog(str);
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps"></q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
