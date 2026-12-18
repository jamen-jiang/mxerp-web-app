<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group.js';
import SalesSpuOtherAssignItemApi from '@/api/sales-spu-other-assign-item';
import SalesSpuApi from '@/api/sales-spu.js';
import SpuApi from '@/api/spu.js';
import WarehouseApi from '@/api/warehouse.js';
import { license } from '@/constants/license';
import { ProductTypeEnum } from '@/enums/index.js';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
import { exportXlsx } from '@/utils/xlsx';
import SalesSpuOtherAssignItemForm from './components/sales-spu-other-assign-item-form.vue';
defineOptions({ name: 'SalesSpuOtherAssignItem' });
const initData = () => {
  let data = {
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    salesSpus: [] as Array<Base.ComboBoxItem>,
    warehouses: [] as Array<BasicData.WarehouseDto>,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueKeys: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.SalesSpuOtherAssignItemDto, BasicData.SalesSpuOtherAssignItemRequest>({
  api: SalesSpuOtherAssignItemApi.query,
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
      fixed: 'left',
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'customerGroupCode',
      title: '客户组代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.customerGroupCode,
    },
    {
      key: 'customerGroupName',
      title: '客户组名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.customerGroupName,
    },
    {
      key: 'salesSpuCode',
      title: '销售产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'salesSpuName',
      title: '销售产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'salesSpuDescription',
      title: '销售产品描述',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.salesSpuDescription;
      },
    },
    {
      key: 'coating',
      title: '焗色',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.coating;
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
      render: row => row.spuCode,
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuName,
    },
    {
      key: 'spuDescription',
      title: '产品描述',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuDescription,
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCode,
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseName,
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
    uniqueKeys: [],
    customerGroupId: null,
    salesSpuCode: null,
    coating: null,
    spuId: null,
    warehouseId: null,
  },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'customerGroupId',
      label: '客户组',
      componentProps() {
        return {
          options: state.customerGroups,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.CustomerGroupDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'salesSpuCode',
      label: '销售产品',
      componentProps() {
        return {
          options: state.salesSpus,
        };
      },
    },
    {
      type: 'Text',
      field: 'coating',
      label: '焗色',
    },
    {
      type: 'Select',
      field: 'spuId',
      label: '产品',
      componentProps() {
        return {
          options: spuProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: spuProps.scroll,
          onSearch: spuProps.search,
          renderLabel: (option: BasicData.SpuDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'warehouseId',
      label: '仓库',
      componentProps() {
        return {
          options: state.warehouses,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.WarehouseDto) => `${option.code}(${option.name})`,
        };
      },
    },
  ],
});
const salesSpuOtherAssignItemFormFormRef = ref();
const importFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(ProductTypeEnum.EndProduct).then(res => {
    state.salesSpus = res.data;
  });
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
};
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    SalesSpuOtherAssignItemApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  salesSpuOtherAssignItemFormFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个销售产品其他分配项!');
      return;
    }
    salesSpuOtherAssignItemFormFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [];
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys ?? [];
    if (ids.length <= 0) {
      window.$message?.error('请选择销售产品其他分配项!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '销售产品其他分配项列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.SalesSpuOtherAssignItem.System_SalesSpuOtherAssignItem_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.SalesSpuOtherAssignItem.System_SalesSpuOtherAssignItem_Modify" @click="edit()">
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.SalesSpuOtherAssignItem.System_SalesSpuOtherAssignItem_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <SalesSpuOtherAssignItemForm ref="salesSpuOtherAssignItemFormFormRef" @refresh="refresh"></SalesSpuOtherAssignItemForm>
    <import-form ref="importFormRef" title="销售产品其他分配项导入" :export="SalesSpuOtherAssignItemApi.exportTemplate" :import="SalesSpuOtherAssignItemApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
