<script lang="tsx" setup>
import { license } from '@/constants/license';
import FtpFileApi from '@/api/ftp-file';
import ImportForm from './components/import-form.vue';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'OrderFile' });
const initData = () => {
  let data = {};
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<File.FtpFileDto, File.FtpFileRequest>({
  api: FtpFileApi.query,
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
      key: 'fileName',
      title: '文件名',
      width: 400,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'fileExtend',
      title: '扩展名',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'fileSize',
      title: '文件大小',
      width: 100,
      align: 'center',
    },
    {
      key: 'savePath',
      title: '保存路径',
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
  ],
  form: { uniqueValues: [], path: null, fileName: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'fileName',
      label: '文件名',
    },
  ],
});
const importFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    FtpFileApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const importFile = () => {
  importFormRef.value.openDialog(form.value.path);
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择文件!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportFile = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    FtpFileApi.export(ids);
  });
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-contract-down-left-28-regular" :licenses="license.FtpFile.System_FtpFile_Import" @click="importFile">上传</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" :licenses="license.FtpFile.System_FtpFile_Export" @click="exportFile()">{{ $t('common.export') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.FtpFile.System_FtpFile_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
    <import-form ref="importFormRef" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
