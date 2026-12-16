<script lang="tsx" setup>
import { license } from '@/constants/license';
import SerialNumberForm from './components/serial-number-form.vue';
import SerialNumberApi from '@/api/serial-number';
import { useEnumStore } from '@/store/modules';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'SerialNumber' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    serialNumberTypeDict: enumStore.getItems('SerialNumberTypeEnum'),
    dateTypeDict: enumStore.getItems('DateTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<System.SerialNumberDto, System.SerialNumberRequest>({
  api: SerialNumberApi.query,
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
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`SerialNumberTypeEnum.${row.type}`);
      },
    },
    {
      key: 'number',
      title: '号码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'prefix',
      title: '前缀',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'year',
      title: '年',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'month',
      title: '月',
      width: 50,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'day',
      title: '日',
      width: 50,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'dateFormat',
      title: '时间格式',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'pad',
      title: '补充数量',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'padSymbol',
      title: '补充符号',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isSplit',
      title: '是否分割',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isSplit} disabled />;
      },
    },
    {
      key: 'splitSymbol',
      title: '分割符号',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'rule',
      title: '规则',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.rule ? $t(`DateTypeEnum.${row.rule}`) : row.rule;
      },
    },
    {
      key: 'nextSerialNumber',
      title: '下一流水号',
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
  form: { uniqueValues: [], type: null },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'type',
      label: '类型',
      componentProps() {
        return {
          options: state.serialNumberTypeDict,
          renderLabel: (option: Base.ComboBoxItem) => $t(`SerialNumberTypeEnum.${option.value}`),
        };
      },
    },
  ],
});
const serialNumberFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    SerialNumberApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  serialNumberFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个流水号!');
      return;
    }
    serialNumberFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择流水号!');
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
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.SerialNumber.System_SerialNumber_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.SerialNumber.System_SerialNumber_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.SerialNumber.System_SerialNumber_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
    <serial-number-form ref="serialNumberFormRef" @refresh="refresh"></serial-number-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
