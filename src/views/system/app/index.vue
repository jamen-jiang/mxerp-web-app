<script lang="tsx" setup>
import { license } from '@/constants/license';
import AppForm from './components/app-form.vue';
import AppApi from '@/api/app';
import { AppTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { NFlex } from 'naive-ui';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'App' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<System.AppDto, Base.PagedResultRequestDto>({
  api: AppApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      multiple: false,
      width: 30,
      fixed: 'left',
    },
    {
      key: 'title',
      title: () => $t('App.Title'),
      width: 200,
      align: 'left',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.meta.title;
      },
    },
    {
      key: 'icon',
      title: () => $t('App.Icon'),
      width: 50,
      align: 'center',
      fixed: 'left',
      render: row => {
        if (!row.meta.icon) return '';
        return (
          <div class="flex-center">
            <SvgIcon icon={row.meta.icon} class="text-icon" />
          </div>
        );
      },
    },
    {
      key: 'name',
      title: () => $t('App.Name'),
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'i18nKey',
      title: () => $t('App.I18nKey'),
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.meta.i18nKey;
      },
    },
    {
      key: 'type',
      title: () => $t('App.Type'),
      width: 100,
      align: 'center',
      fixed: 'left',
      render: row => {
        return $t(`AppTypeEnum.${row.type}`);
      },
    },
    {
      key: 'path',
      title: () => $t('App.Path'),
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'component',
      title: () => $t('App.Component'),
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'license',
      title: () => $t('App.License'),
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isKeepAlive',
      title: () => $t('App.IsKeepAlive'),
      width: 100,
      align: 'center',
      render: row => {
        return <QSwitch value={row.meta.isKeepAlive} disabled />;
      },
    },
    {
      key: 'fixedIndexInTab',
      title: () => $t('App.FixedIndexInTab'),
      width: 140,
      align: 'center',
      render: row => {
        return row.meta.fixedIndexInTab;
      },
    },
    {
      key: 'isMultiTab',
      title: () => $t('App.IsMultiTab'),
      width: 150,
      align: 'center',
      render: row => {
        return <QSwitch value={row.meta.isMultiTab} disabled />;
      },
    },
    {
      key: 'isHide',
      title: () => $t('App.IsHide'),
      width: 80,
      align: 'center',
      render: row => {
        return <QSwitch value={row.meta.isHide} disabled />;
      },
    },
    {
      key: 'sort',
      title: () => $t('App.Sort'),
      width: 100,
      align: 'center',
      render: row => {
        return row.meta.sort;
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
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 110,
      align: 'center',
      fixed: 'right',
      render: row => {
        const buttonGroup = [];
        if (row.type != AppTypeEnum.Resource) {
          buttonGroup.push(
            <QButton type="primary" size="tiny" licenses={license.App.System_App_Add} onClick={() => add(row.id)}>
              {$t('common.add')}
            </QButton>
          );
        }
        buttonGroup.push(
          <QButton type="warning" size="tiny" licenses={license.App.System_App_Modify} onClick={() => edit(row.id)}>
            {$t('common.modify')}
          </QButton>
        );
        return <NFlex>{buttonGroup}</NFlex>;
      },
    },
  ],
});
const appFormRef = ref();
const remove = async () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择应用!');
    return;
  }
  await AppApi.remove(form.value.uniqueValues[0] as number).then(async () => {
    window.$message?.success('删除成功');
    await refresh();
  });
};
const add = (id?: number | null) => {
  appFormRef.value.openDialog(undefined, id);
};
const edit = (id?: number | null) => {
  const value = id || (form.value.uniqueValues.length > 0 ? form.value.uniqueValues[0] : undefined);
  if (!value) {
    window.$message?.error('请选择应用!');
    return;
  }
  appFormRef.value.openDialog(value);
};
</script>

<template>
  <q-view>
    <q-table :data="data" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" tree virtual-scroll scrollX="2860">
      <template #buttons>
        <q-button type="primary" icon="fluent:apps-add-in-24-regular" :license="license.App.System_App_Add" @click="add()">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent:draw-shape-24-regular" :license="license.App.System_App_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove">
          <template #trigger>
            <q-button type="danger" icon="fluent:delete-28-regular" :license="license.App.System_App_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
    <app-form ref="appFormRef" @refresh="refresh"></app-form>
  </q-view>
</template>
<style scoped lang="scss"></style>
