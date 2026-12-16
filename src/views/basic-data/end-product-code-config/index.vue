<script lang="tsx" setup>
import { license } from '@/constants/license';
import EndProductCodeConfigForm from './components/end-product-code-config-form.vue';
import EndProductCodeConfigApi from '@/api/end-product-code-config';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'EndProductCodeConfig' });
const initData = () => {
  let data = {};
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.EndProductCodeConfigDto, BasicData.EndProductCodeConfigRequest>({
  api: EndProductCodeConfigApi.query,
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
      key: 'category',
      title: '分类',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'degreesType',
      title: '度数类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'sort',
      title: '排序',
      width: 80,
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
  form: { uniqueValues: [], category: null, code: null, degreesType: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'category',
      label: '分类',
    },
    {
      type: 'Text',
      field: 'code',
      label: '成品代码',
    },
    {
      type: 'Text',
      field: 'degreesType',
      label: '度数类型',
    },
  ],
});
const endProductCodeConfigFormRef = ref();
const importFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    EndProductCodeConfigApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  endProductCodeConfigFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个成品代码配置!');
      return;
    }
    endProductCodeConfigFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [];
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues ?? [];
    if (ids.length <= 0) {
      window.$message?.error('请选择成品代码配置!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({
    fileName: '成品代码配置列表',
    columns: tableColumns.value,
    data: data.value,
    uniqueValues: form.value.uniqueValues,
    rowKey: rowKey,
  });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
onMounted(() => {});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.EndProductCodeConfig.System_EndProductCodeConfig_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.EndProductCodeConfig.System_EndProductCodeConfig_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.EndProductCodeConfig.System_EndProductCodeConfig_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <end-product-code-config-form ref="endProductCodeConfigFormRef" @refresh="refresh"></end-product-code-config-form>
    <import-form ref="importFormRef" title="成品代码配置导入" :export="EndProductCodeConfigApi.exportTemplate" :import="EndProductCodeConfigApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
