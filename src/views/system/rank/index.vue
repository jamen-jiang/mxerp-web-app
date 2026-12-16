<script lang="tsx" setup>
import { license } from '@/constants/license';
import RankForm from './components/rank-form.vue';
import RankApi from '@/api/rank';
import { $t } from '@/locales';
import { NFlex } from 'naive-ui';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Rank' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<System.RankDto, Base.PagedResultRequestDto>({
  api: RankApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      multiple: false,
      width: 30,
      fixed: 'left',
    },
    {
      key: 'name',
      title: '职级名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'sort',
      title: '排序',
      width: 100,
      align: 'center',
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
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 110,
      align: 'center',
      fixed: 'right',
      render: row => {
        return (
          <NFlex>
            <QButton type="primary" size="tiny" licenses={license.Rank.System_Rank_Add} onClick={() => add(row.id)}>
              {$t('common.add')}
            </QButton>
            <QButton type="warning" size="tiny" licenses={license.Rank.System_Rank_Modify} onClick={() => edit(row.id)}>
              {$t('common.modify')}
            </QButton>
          </NFlex>
        );
      },
    },
  ],
});
const rankFormRef = ref();
const remove = async () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择职级!');
    return;
  }
  await RankApi.remove(form.value.uniqueValues[0] as number).then(async () => {
    window.$message?.success('删除成功');
    await refresh();
  });
};
const add = (id?: number | null) => {
  rankFormRef.value.openDialog(undefined, id);
};
const edit = (id?: number | null) => {
  const value = id || (form.value.uniqueValues.length > 0 ? form.value.uniqueValues[0] : undefined);
  if (!value) {
    window.$message?.error('请选择职级!');
    return;
  }
  rankFormRef.value.openDialog(value);
};
</script>

<template>
  <q-view>
    <q-table :data="data" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" tree default-expand-all virtual-scroll scrollX="1250">
      <template #buttons>
        <q-button type="primary" icon="fluent:apps-add-in-24-regular" :license="license.Rank.System_Rank_Add" @click="add()">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent:draw-shape-24-regular" :license="license.Rank.System_Rank_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove">
          <template #trigger>
            <q-button type="danger" icon="fluent:delete-28-regular" :license="license.Rank.System_Rank_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
    <rank-form ref="rankFormRef" @refresh="refresh"></rank-form>
  </q-view>
</template>
<style scoped lang="scss"></style>
