<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import SalesSkuApi from '@/api/sales-sku';
import SalesSpuApi from '@/api/sales-spu';
import SupplierApi from '@/api/supplier';
import { Columns } from '@/components/table/types';
import { license } from '@/constants/license';
import { ActionEnum, EntityTypeEnum, ProductTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useAttributeStore, useSpecAttributeStore } from '@/store/modules';
import { formatDateTime } from '@/utils/date';
import { useEventBus } from '@/utils/event-bus';
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import { exportXlsx } from '@/utils/xlsx';
defineOptions({ name: 'SalesSku' });
useEventBus('sales-sku-change', () => refresh());
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const { routerPush } = useRouterPush();
const attributeStore = useAttributeStore();
const specAttributeStore = useSpecAttributeStore();
const initData = () => {
  let data = {
    salesSpus: [] as Array<Base.ComboBoxItem>,
    suppliers: [] as Array<BasicData.SupplierDto>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());
const getColumns = () => {
  let columns: Columns<BasicData.SalesSkuDto> = [];
  columns.push(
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
      key: 'opc',
      title: 'OPC',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    }
  );
  specAttributeStore.specAttributes
    .filter(x => x.productType == props.productType)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      columns.push({
        key: item.code!,
        title: item.name!,
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => getSpecAttributeValue(row.specAttributes, item.code),
      });
    });
  attributeStore.attributes
    .filter(x => x.entityType == EntityTypeEnum.SalesSku && x.productType == props.productType)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      columns.push({
        key: item.code!,
        title: item.name!,
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => {
          const value = row.attributes ? row.attributes[item.code!] : null;
          if (value && value instanceof Array) {
            return value.join(',');
          }
          return value;
        },
      });
    });
  columns.push(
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
    }
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.SalesSkuDto, BasicData.SalesSkuRequest>({
  api: SalesSkuApi.query,
  rowKey: row => row.id ?? 0,
  immediate: false,
  tableColumns: getColumns(),
  form: {
    uniqueKeys: [],
    productType: props.productType,
    customerGroupId: null,
    salesSpuCode: null,
    specAttributes: null,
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
          // labelField: 'code',
          // valueField: 'code',
        };
        // return {
        //   options: salesLensProps.options.value,
        //   valueField: 'code',
        //   onScroll: salesLensProps.scroll,
        //   onSearch: salesLensProps.search,
        //   renderLabel: (option: BasicData.SalesLensResponse) => `${option.code}(${option.storeCode})`,
        // };
      },
    },
    {
      type: 'SpecAttribute',
      field: 'specAttributes',
      label: '规格属性',
      componentProps() {
        return {
          attributes: specAttributeStore.specAttributes.filter(x => x.productType == props.productType),
        };
      },
    },
    {
      type: 'Attribute',
      field: 'attributes',
      label: '属性',
      componentProps() {
        return {
          attributes: attributeStore.attributes.filter(x => x.entityType == EntityTypeEnum.SalesSku && x.productType == props.productType),
        };
      },
    },
  ],
});
const importFormRef = ref();
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    SalesSkuApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
/** 加载基础数据,字典等 */
const init = async () => {
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(props.productType ?? '').then(res => {
    state.salesSpus = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const add = () => {
  routerPush({ name: 'basic-data_sales-sku-detail', query: { title: '添加销售Sku', productType: form.value.productType, action: ActionEnum.ADD } });
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个销售Sku!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'basic-data_sales-sku-detail', query: { title: '销售Sku项详情' + (row?.id ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择销售Sku!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '销售Sku列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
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
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.SalesSku.System_SalesSku_Add" @click="add" v-if="productType == ProductTypeEnum.SemiProduct">
          {{ $t('common.add') }}
        </q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.SalesSku.System_SalesSku_Modify" split @click="edit()">
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm @positive-click="remove()" v-if="productType == ProductTypeEnum.SemiProduct">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.SalesSku.System_SalesSku_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <import-form
      ref="importFormRef"
      title="销售Sku导入"
      :export="() => SalesSkuApi.exportTemplate(props.productType)"
      :import="file => SalesSkuApi.import(props.productType, file)"
      @refresh="refresh"
    ></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
