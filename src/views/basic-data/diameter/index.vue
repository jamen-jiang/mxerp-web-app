<script lang="tsx" setup>
import { license } from '@/constants/license';
import DiameterForm from './components/diameter-form.vue';
import { NTag } from 'naive-ui';
import DiameterApi from '@/api/diameter';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { getContrastColor } from '@/utils/common.js';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Diameter' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.DiameterDto, BasicData.DiameterRequest>({
  api: DiameterApi.query,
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
      key: 'size',
      title: '直径大小',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'color',
      title: '颜色',
      width: 150,
      align: 'center',
      render: row => {
        return (
          <NTag bordered={false} color={{ color: row.color ?? undefined, textColor: getContrastColor(row.color ?? '') }}>
            {row.color}
          </NTag>
        );
      },

      // h(NColorPicker, {
      //   value: row.color,
      //   disabled: true,
      // }),
    },
    {
      key: 'r',
      title: 'R',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'g',
      title: 'G',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'b',
      title: 'B',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isDefault',
      title: '是否默认',
      width: 100,
      align: 'center',
      render: row => {
        return <QSwitch value={row.isDefault} disabled />;
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 250,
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
  form: { uniqueValues: [], size: null },
  searchColumns: () => [
    {
      type: 'Number',
      field: 'size',
      label: '直径大小',
    },
  ],
});
const diameterFormRef = ref();
const importFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    DiameterApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  diameterFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个直径!');
      return;
    }
    diameterFormRef.value.openDialog(ids[0]);
  });
};
const setDefault = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个直径!');
      return;
    }
    DiameterApi.setDefault(ids[0]).then(() => {
      window.$message?.success('默认直径设置成功');
      refresh();
    });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择直径!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '直径列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Diameter.System_Diameter_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Diameter.System_Diameter_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="setDefault()">
          <template #trigger>
            <q-button type="error" icon="fluent-settings-48-regular" :licenses="license.Diameter.System_Diameter_SetDefault">设置默认直径</q-button>
          </template>
          是否设置默认直径?
        </n-popconfirm>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Diameter.System_Diameter_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <diameter-form ref="diameterFormRef" @refresh="refresh"></diameter-form>
    <import-form ref="importFormRef" title="直径导入" :export="DiameterApi.exportTemplate" :import="DiameterApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
