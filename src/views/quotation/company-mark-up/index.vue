<script lang="tsx" setup>
import CompanyApi from '@/api/company';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
defineOptions({ name: 'Quotation' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.CompanyResponse, BasicData.CompanyRequest>({
  api: CompanyApi.query,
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
      title: '公司代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '公司名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'markUp',
      title: '加成',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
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
      label: '公司代码',
    },
  ],
});
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择公司产品报价!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '公司产品报价列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
