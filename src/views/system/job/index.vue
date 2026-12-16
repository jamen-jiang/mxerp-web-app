<script lang="tsx" setup>
import { license } from '@/constants/license';
import JobForm from './components/job-form.vue';
import JobApi from '@/api/job';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Job' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Job.JobDto, Job.JobRequest>({
  api: JobApi.query,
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
      key: 'name',
      title: '任务名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'beanName',
      title: '目标Bean名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'methodName',
      title: '目标方法名',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cron',
      title: 'Cron表达式',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'nextTime',
      title: '下一次执行',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => formatDateTime(row.nextTime),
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
      key: 'jobId',
      title: '是否启用',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={!!row.jobId} disabled />;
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
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 170,
      align: 'center',
      fixed: 'right',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.jobId) {
          return (
            <n-popconfirm
              on-positive-click={() => execute(row.id)}
              v-slots={{
                trigger: () => {
                  return (
                    <q-button type="success" icon="fluent:lightbulb-48-regular" license={license.Job.System_Job_Execute}>
                      立即执行
                    </q-button>
                  );
                },
              }}
            >
              是否立即执行?
            </n-popconfirm>
          );
        }
      },
    },
  ],
  form: { uniqueValues: [], name: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'name',
      label: '任务名称',
    },
  ],
});
const jobFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    JobApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const start = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    JobApi.start(ids).then(() => {
      window.$message?.success('开始成功');
      refresh();
    });
  });
};
const stop = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    JobApi.stop(ids).then(() => {
      window.$message?.success('停止成功');
      refresh();
    });
  });
};
const execute = async (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个任务!');
      return;
    }
    JobApi.execute(ids[0]).then(() => {
      window.$message?.success('执行成功');
    });
  });
};
const add = () => {
  jobFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个任务!');
      return;
    }
    jobFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择任务!');
      return undefined;
    }
  }
  callBack(ids);
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Job.System_Job_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Job.System_Job_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="start()">
          <template #trigger>
            <q-button type="success" icon="fluent-play-circle-48-regular" :licenses="license.Job.System_Job_Start">{{ $t('common.start') }}</q-button>
          </template>
          {{ $t('common.confirmStart') }}
        </n-popconfirm>
        <n-popconfirm @positive-click="stop()">
          <template #trigger>
            <q-button type="error" icon="fluent-record-stop-48-regular" :licenses="license.Job.System_Job_Stop">{{ $t('common.stop') }}</q-button>
          </template>
          {{ $t('common.confirmStop') }}
        </n-popconfirm>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Job.System_Job_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>

    <job-form ref="jobFormRef" @refresh="refresh"></job-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
