<script lang="tsx" setup>
import { license } from '@/constants/license';
import ProcessForm from './components/process-form.vue';
import ProcessApi from '@/api/process';
import { useEnumStore } from '@/store/modules';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx.js';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Process' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    processTypeDict: enumStore.getItems('ProcessTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.ProcessDto, BasicData.ProcessRequest>({
  api: ProcessApi.query,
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
      key: 'type',
      title: '类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`ProcessTypeEnum.${row.type}`);
      },
    },
    {
      key: 'code',
      title: '工序代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '工序名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'price',
      title: '价格',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cost',
      title: '成本',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isCFUsable',
      title: '是否车房可用',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isCFUsable} disabled />;
      },
    },
    {
      key: 'isKCUsable',
      title: '是否库存可用',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isKCUsable} disabled />;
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
  form: { uniqueValues: [], type: null, code: null, name: null },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'type',
      label: '类型',
      componentProps() {
        return {
          options: state.processTypeDict,
        };
      },
    },
    {
      type: 'Text',
      field: 'code',
      label: '工序代码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '工序名称',
    },
  ],
});
const processFormRef = ref();
const importFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    ProcessApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  processFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个工序!');
      return;
    }
    processFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择工序!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '工序列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Process.System_Process_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Process.System_Process_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Process.System_Process_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <process-form ref="processFormRef" @refresh="refresh"></process-form>
    <import-form ref="importFormRef" title="工序导入" :export="ProcessApi.exportTemplate" :import="ProcessApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
