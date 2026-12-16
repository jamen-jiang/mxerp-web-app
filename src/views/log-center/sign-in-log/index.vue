<script lang="tsx" setup>
import SignInLogApi from '@/api/sign-in-log';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import { useEnumStore, useRefStore } from '@/store/modules';
import { $t } from '@/locales';
defineOptions({ name: 'SignInLog' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    signEntryTypeDict: enumStore.getItems('SignEntryTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<LogCenter.SignInLogDto, LogCenter.SignInLogRequest>({
  api: SignInLogApi.query,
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
        return $t(`SignEntryTypeEnum.${row.type}`);
      },
    },
    {
      key: 'userCode',
      title: '用户账号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
      key: 'errorMessage',
      title: '错误信息',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.errorMessage) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.errorMessage ?? '')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
    {
      key: 'exception',
      title: '异常信息',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.exception) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.exception ?? '')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
  ],
  form: { uniqueValues: [], type: null, userCode: null, userName: null, startedTime: prevMonthDate(3), endedTime: endOfDay(), isSuccess: null },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'type',
      label: '类型',
      componentProps() {
        return {
          options: state.signEntryTypeDict,
          renderLabel: (option: Base.ComboBoxItem) => $t(`SignEntryTypeEnum.${option.value}`),
        };
      },
    },
    {
      type: 'Text',
      field: 'userCode',
      label: '用户账号',
    },
    {
      type: 'Text',
      field: 'userName',
      label: '用户名称',
    },
    {
      type: 'DatePicker',
      field: ['startedTime', 'endedTime'],
      label: '登录时间',
    },
    {
      type: 'Radio',
      field: 'isSuccess',
      label: '是否成功',
    },
  ],
});
const show = (str: string) => {
  useRefStore().textViewRef.openDialog(str);
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps"></q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
