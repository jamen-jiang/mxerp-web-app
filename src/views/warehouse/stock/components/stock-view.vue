<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import StockApi from '@/api/stock';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import { useAttributeStore, useEnumStore, useSpecAttributeStore } from '@/store/modules';
import { EntityTypeEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
import { Columns } from '@/components/table/types';
defineOptions({ name: 'Stock' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const enumStore = useEnumStore();
const attributeStore = useAttributeStore();
const specAttributeStore = useSpecAttributeStore();
const initData = () => {
  let data = {
    warehouses: [] as Array<BasicData.WarehouseDto>,
    suppliers: [] as BasicData.SupplierDto[],
    eyeTypeDict: enumStore.getItems('EyeTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueKeys: [], code: null },
  isLoad: true,
});
const getColumns = () => {
  let columns: Columns<Warehouse.StockDto> = [];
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
      key: 'spuCode',
      title: '产品代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCode,
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuName,
    }
  );
  specAttributeStore.specAttributes
    .filter(x => x.productType == props.productType)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      columns.push({
        key: item.code!,
        title: item.name!,
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => getSpecAttributeValue(row.specAttributes, item.code),
      });
    });
  attributeStore.attributes
    .filter(x => x.entityType == EntityTypeEnum.Sku && x.productType == props.productType)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      columns.push({
        key: item.code!,
        title: item.name!,
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => {
          const value = row.specAttributes ? getSpecAttributeValue(row.specAttributes, item.code) : null;
          if (Array.isArray(value)) {
            return value.join(',');
          }
          return value;
        },
      });
    });
  columns.push(
    {
      key: 'supplierCode',
      title: '供应商代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCode,
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'qty',
      title: '现存量',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'freezeQty',
      title: '冻结库存',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'actualQty',
      title: '实际库存',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'unitCode',
      title: '单位',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    }
    // {
    //   key: 'upperLimitQty',
    //   title: '上限库存',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'lowerLimitQty',
    //   title: '下限库存',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.StockDto, Warehouse.StockRequest>({
  api: StockApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: getColumns(),
  form: {
    uniqueKeys: [],
    productType: props.productType,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    specAttributes: null,
    isGreaterThanZero: null,
    isFreezeQtyGreaterThanZero: null,
  },
  searchColumns: () => [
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
      field: 'supplierId',
      label: '供应商',
      componentProps() {
        return {
          options: state.suppliers,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.SupplierDto) => `${option.code}(${option.name})`,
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
          attributes: attributeStore.attributes.filter(x => x.entityType == EntityTypeEnum.Sku && x.productType == props.productType),
        };
      },
    },
    {
      type: 'Radio',
      field: 'isGreaterThanZero',
      label: '是否现存量大于0',
    },
    {
      type: 'Radio',
      field: 'isFreezeQtyGreaterThanZero',
      label: '是否冻结库存大于0',
    },
  ],
});

/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '库存列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
// const action = (id: number | undefined, callBack: Function) => {
//   let ids = [] as Array<number>;
//   if (id) {
//     ids.push(id);
//   } else {
//     ids = state.request.query.ids ?? [];
//     if (ids.length <= 0) {
//       window.$message?.error('请选择库存!');
//       return undefined;
//     }
//   }
//   callBack(ids);
// };
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
