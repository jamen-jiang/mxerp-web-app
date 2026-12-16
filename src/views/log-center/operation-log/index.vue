<script lang="tsx" setup>
import OperationLogApi from '@/api/operation-log';
import { $t } from '@/locales';
import { useRefStore } from '@/store/modules';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
defineOptions({ name: 'OperationLog' });
const initData = () => {
  let data = {
    current: {} as LogCenter.OperationLogDto,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<LogCenter.OperationLogDto, LogCenter.OperationLogRequest>({
  api: OperationLogApi.query,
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
      key: 'traceId',
      title: 'TraceId',
      width: 280,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'userName',
      title: '用户名',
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
      key: 'apiModule',
      title: '接口模块',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'apiName',
      title: '接口名称',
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
      key: 'request',
      title: '请求数据',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.hasRequest) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.id ?? 0, 'request')}>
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
        if (row.hasResponse) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.id ?? 0, 'response')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
    {
      key: 'errorMessage',
      title: '错误信息',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.hasErrorMessage) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.id ?? 0, 'errorMessage')}>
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
        if (row.hasException) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.id ?? 0, 'exception')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
  ],
  form: {
    uniqueValues: [],
    traceId: null,
    userName: null,
    apiModule: null,
    apiName: null,
    startedTime: prevMonthDate(3),
    endedTime: endOfDay(),
    isSuccess: null,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'traceId',
      label: 'TraceId',
    },
    {
      type: 'Text',
      field: 'userName',
      label: '用户名',
    },
    {
      type: 'Text',
      field: 'apiModule',
      label: '接口模块',
    },
    {
      type: 'Text',
      field: 'apiName',
      label: '接口名称',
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
const show = async (id: number, key: string) => {
  if (state.current.id != id) {
    await OperationLogApi.detail(id).then(res => {
      state.current = res.data;
    });
  }
  useRefStore().textViewRef.openDialog(state.current[key as keyof typeof state.current]);
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps"></q-table>
  </q-view>
</template>

<style scoped lang="scss">
.el-tree {
  width: 180px;
}
</style>
