<script lang="tsx" setup>
import { license } from '@/constants/license';
import RetailOrderWorkStepForm from './components/retail-order-work-step-form.vue';
import RetailOrderWorkStepApi from '@/api/retail-order-work-step';
import { useDictionaryStore } from '@/store/modules';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx.js';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'RetailOrderWorkStep' });
const dictionaryStore = useDictionaryStore();
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.RetailOrderWorkStepDto, BasicData.RetailOrderWorkStepRequest>({
  api: RetailOrderWorkStepApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      key: 'sequence',
      title: '序列',
      width: 60,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'departmentName',
      title: '部门',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'code',
      title: '代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'prevName',
      title: '上一个工作步骤',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'nextName',
      title: '下一个工作步骤',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
  form: { uniqueValues: [], code: null, name: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'code',
      label: '代码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '名称',
    },
  ],
});
const retailOrderWorkStepFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    RetailOrderWorkStepApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  retailOrderWorkStepFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个工作步骤!');
      return;
    }
    retailOrderWorkStepFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择工作步骤!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  await exportXlsx({
    fileName: '工作步骤列表',
    columns: tableColumns.value,
    data: data.value,
    uniqueValues: form.value.uniqueValues,
    rowKey: rowKey,
  });
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.RetailOrderWorkStep.System_RetailOrderWorkStep_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.RetailOrderWorkStep.System_RetailOrderWorkStep_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.RetailOrderWorkStep.System_RetailOrderWorkStep_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
    <retail-order-work-step-form ref="retailOrderWorkStepFormRef" @refresh="refresh"></retail-order-work-step-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
