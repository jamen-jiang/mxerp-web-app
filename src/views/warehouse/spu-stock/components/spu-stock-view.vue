<script lang="tsx" setup>
import SkuInfoView from '@/views/common/sku-info-view.vue';
import WarehouseApi from '@/api/warehouse';
import SpuStockApi from '@/api/spu-stock';
import { DataTableCreateSummary } from 'naive-ui';
import SupplierApi from '@/api/supplier';
import { ProductTypeEnum, QtyTypeEnum } from '@/enums';
import ExportDetailForm from './export-detail-form.vue';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
import { useRoute } from 'vue-router';
defineOptions({ name: 'SpuStock' });
const route = useRoute();
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const initData = () => {
  let data = {
    warehouses: [] as Array<BasicData.WarehouseResponse>,
    suppliers: [] as BasicData.SupplierResponse[],
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueValues: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.SpuStockResponse, Warehouse.SpuStockRequest>({
  api: SpuStockApi.query,
  rowKey: row => `${row.spuId}|${row.warehouseId}`,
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
    },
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
    // {
    //   key: 'maxSPH',
    //   title: '最大SPH',
    //   width: 80,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'minSPH',
    //   title: '最小SPH',
    //   width: 80,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'maxCYL',
    //   title: '最大CYL',
    //   width: 80,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'minCYL',
    //   title: '最小CYL',
    //   width: 80,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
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
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.qty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, QtyTypeEnum.Qty)}>
            {row.qty}
          </QButton>
        );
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
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.freezeQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, QtyTypeEnum.FreezeQty)}>
            {row.freezeQty}
          </QButton>
        );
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
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.actualQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, QtyTypeEnum.ActualQty)}>
            {row.actualQty}
          </QButton>
        );
      },
    },
    // {
    //   key: 'upperLimitQty',
    //   title: '上限库存',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     if (row.productType == ProductTypeEnum.Accessory) {
    //       return row.upperLimitQty;
    //     }
    //     return (
    //       <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, QtyTypeEnum.UpperLimitQty)}>
    //         {row.upperLimitQty}
    //       </QButton>
    //     );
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
    //   render: row => {
    //     if (row.productType == ProductTypeEnum.Accessory) {
    //       return row.lowerLimitQty;
    //     }
    //     return (
    //       <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, QtyTypeEnum.LowerLimitQty)}>
    //         {row.lowerLimitQty}
    //       </QButton>
    //     );
    //   },
    // },
    {
      key: 'unitCode',
      title: '单位',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
  ],
  form: {
    uniqueValues: [],
    productType: props.productType,
    group: route.query.group as string | null,
    spuId: null,
    supplierId: null,
    warehouseId: Number(route.query.warehouseId) || null,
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
          renderLabel: (option: BasicData.SpuResponse) => `${option.code}(${option.name})`,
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
          renderLabel: (option: BasicData.SupplierResponse) => `${option.code}(${option.name})`,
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
          renderLabel: (option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`,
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
const summaryColumns: DataTableCreateSummary<Warehouse.SpuStockResponse> = pageData => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
    freezeQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.freezeQty ?? 0), 0)
      ),
    },
    actualQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.actualQty ?? 0), 0)
      ),
    },
    upperLimitQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.upperLimitQty ?? 0), 0)
      ),
    },
    lowerLimitQty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.lowerLimitQty ?? 0), 0)
      ),
    },
  };
};
const skuInfoViewRef = ref();
const exportDetailFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
};
const showSkuInfoView = (spuId: number, warehouseId: number, qtyType: QtyTypeEnum) => {
  SpuStockApi.getSkuInfos(form.value.productType ?? '', spuId, warehouseId).then(res => {
    let request: Base.SkuInfoViewRequest = { qtyType: qtyType, productType: form.value.productType };
    request.skuInfos = res.data;
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '产品库存列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportStockDetailsExcel = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    exportDetailFormRef.value.openDialog(form.value.productType, ids);
  });
  //StockApi.exportStockDetails(form.value);
};
const exportDifferentiateExcel = async () => {
  SpuStockApi.exportDifferentiate(form.value);
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择库存!');
      return undefined;
    }
  }
  callBack(ids);
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table
      :row-key="rowKey"
      :data="data"
      :columns="tableColumns"
      :pagination="pagination"
      v-model:checked-row-keys="form.uniqueValues"
      :search-form-props="searchFormProps"
      :summary="summaryColumns"
    >
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportStockDetailsExcel()">导出明细列表</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportDifferentiateExcel" v-if="productType == ProductTypeEnum.EndProduct">导出区分+-</q-button>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <ExportDetailForm ref="exportDetailFormRef"></ExportDetailForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
