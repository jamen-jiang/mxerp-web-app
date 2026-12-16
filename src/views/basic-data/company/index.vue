<script lang="tsx" setup>
import { license } from '@/constants/license';
import CompanyApi from '@/api/company';
import { useRouterPush } from '@/hooks/common/router';
import { ActionEnum } from '@/enums';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { Columns } from '@/components/table/types';
import { exportXlsx } from '@/utils/xlsx';
import { useEventBus } from '@/utils/event-bus';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Company' });
useEventBus('company-change', () => refresh());
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const initData = () => {
  let data = {};
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.CompanyDto, BasicData.CompanyRequest>({
  api: CompanyApi.query,
  rowKey: row => row.id ?? 0,
  immediate: false,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      type: 'expand',
      width: 30,
      fixed: 'left',
      renderExpand: row => {
        return <QTable flexHeight={false} data={row.companyContacts} rowKey={(row: BasicData.CompanyContactDto) => row.id ?? 0} columns={companyContactColumns.value}></QTable>;
      },
    },
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      fixed: 'left',
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'region',
      title: '区域',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return $t(`CompanyRegionEnum.${row.region}`);
      },
    },
    {
      key: 'group',
      title: '组别',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return !row.group ? null : $t(`CompanyGroupEnum.${row.group}`);
      },
    },
    {
      key: 'code',
      title: '代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'name',
      title: '名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'shortName',
      title: '简称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'numberCode',
      title: '数字代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'telephone',
      title: '电话',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'fax',
      title: '传真',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'email',
      title: '邮箱',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'areaCode',
      title: '地区代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.areaCode,
    },
    {
      key: 'postCode',
      title: '邮政编码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.postCode,
    },
    {
      key: 'currencyCode',
      title: '币种',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currencyCode,
    },
    {
      key: 'address',
      title: '地址',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'billingAddress',
      title: '账户地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.billingAddress,
    },
    {
      key: 'sort',
      title: '排序',
      width: 100,
      align: 'center',
    },
    {
      key: 'remark',
      title: '备注',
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
  form: {
    uniqueValues: [],
    code: null,
    name: null,
  },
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
const companyContactColumns = ref<Columns<BasicData.CompanyContactDto>>([
  {
    key: 'key',
    title: () => $t('common.index'),
    align: 'center',
    width: 50,
    fixed: 'left',
    render: (_, index) => {
      return `${index + 1}`;
    },
  },
  {
    key: 'name',
    title: '姓名',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'telephone',
    title: '电话',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'area',
    title: '地区',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'address',
    title: '地址',
    width: 250,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
]);
const importFormRef = ref();
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    CompanyApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
/** 加载基础数据,字典等 */
const init = async () => {};
const add = () => {
  routerPush({ name: 'basic-data_company-detail', query: { title: '添加公司', action: ActionEnum.ADD } });
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个公司!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'basic-data_company-detail', query: { title: '公司详情' + (row?.code ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择公司!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '公司列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
onMounted(async () => {
  await init();
  await refresh();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Company.System_Company_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Company.System_Company_Modify" split @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Company.System_Company_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <import-form ref="importFormRef" title="公司导入" :export="CompanyApi.exportTemplate" :import="CompanyApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
