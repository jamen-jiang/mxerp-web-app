<script lang="tsx" setup>
import { license } from '@/constants/license';
import DictionaryApi from '@/api/dictionary';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { ActionEnum } from '@/enums/index.js';
import { useEventBus } from '@/utils/event-bus';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Dictionary' });
useEventBus('company-change', () => refresh());
const { routerPush } = useRouterPush();
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.DictionaryDto, BasicData.DictionaryRequest>({
  api: DictionaryApi.query,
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
      title: '字典类型',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '字典类型名称',
      width: 250,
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
  form: { uniqueValues: [], name: null, category: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'name',
      label: '字典类型名称',
    },
    {
      type: 'Text',
      field: 'category',
      label: '字典类型',
    },
  ],
});
const dictionaryFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    DictionaryApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  routerPush({ name: 'basic-data_dictionary-detail', query: { title: '字典详情', action: ActionEnum.ADD } });
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个字典!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'basic-data_dictionary-detail', query: { title: '字典详情' + (row?.category ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择字典!');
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
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Dictionary.System_Dictionary_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Dictionary.System_Dictionary_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Dictionary.System_Dictionary_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
