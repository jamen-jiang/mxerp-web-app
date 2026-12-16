<script lang="tsx" setup>
import { license } from '@/constants/license';
import RoutingForm from './components/routing-form.vue';
import RoutingApi from '@/api/routing';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Routing' });
const initData = () => {
  let data = {};
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.RoutingDto, BasicData.RoutingRequest>({
  api: RoutingApi.query,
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
      title: '路线代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '路线名称',
      width: 180,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'stepCount',
      title: '工序数量',
      width: 90,
      align: 'center',
    },
    {
      key: 'workStepCodes',
      title: '工序',
      minWidth: 240,
      align: 'left',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        const steps = row.routingSteps ?? [];
        if (steps.length <= 0) return '';
        return steps.map(x => `${x.sequence}.${x.workStepName ?? ''}`).join(' → ');
      },
    },
    {
      key: 'disabled',
      title: '是否停用',
      width: 90,
      align: 'center',
      render: row => {
        return <QSwitch value={row.disabled} disabled />;
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 200,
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
      label: '路线代码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '路线名称',
    },
  ],
});
const routingFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    RoutingApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  routingFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个工艺路线!');
      return;
    }
    routingFormRef.value.openDialog(ids[0]);
  });
};
const enable = (id?: number) => {
  action(id, (ids: Array<number>) => {
    RoutingApi.enable(ids).then(() => {
      window.$message?.success('启用成功');
      refresh();
    });
  });
};
const disable = (id?: number) => {
  action(id, (ids: Array<number>) => {
    RoutingApi.disable(ids).then(() => {
      window.$message?.success('停用成功');
      refresh();
    });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [];
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues ?? [];
    if (ids.length <= 0) {
      window.$message?.error('请选择工艺路线!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '工艺路线列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
onMounted(() => {});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Routing.System_Routing_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Routing.System_Routing_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Routing.System_Routing_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <n-popconfirm @positive-click="enable()">
          <template #trigger>
            <q-button type="success" icon="fluent:play-28-filled" :licenses="license.Routing.System_Routing_Modify">{{ $t('common.enable') }}</q-button>
          </template>
          {{ $t('common.confirmEnable') }}
        </n-popconfirm>
        <n-popconfirm @positive-click="disable()">
          <template #trigger>
            <q-button type="info" icon="fluent:prohibited-28-filled" :licenses="license.Routing.System_Routing_Modify">{{ $t('common.disable') }}</q-button>
          </template>
          {{ $t('common.confirmDisable') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
    <routing-form ref="routingFormRef" @refresh="refresh"></routing-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
