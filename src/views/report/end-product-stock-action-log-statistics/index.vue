<script lang="tsx" setup>
import SkuInfoView from '@/views/common/sku-info-view.vue';
import WarehouseApi from '@/api/warehouse';
import EndProductStockActionLogStatisticsApi from '@/api/end-product-stock-action-log-statistics';
import { useDictionaryStore } from '@/store/modules/dictionary';
import { endOfDay, prevMonthDate } from '@/utils/date';
import { ProductTypeEnum, StockActionStatisticsLogTypeEnum } from '@/enums';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
defineOptions({ name: 'EndProductStockActionLogStatistics' });
const dictionaryStore = useDictionaryStore();
const initData = () => {
  let data = {
    warehouses: [] as BasicData.WarehouseResponse[],
    enterStockBusinessTypeDict: dictionaryStore.getItems('EnterStockBusinessType'),
    leaveStockBusinessTypeDict: dictionaryStore.getItems('LeaveStockBusinessType'),
    businessTypeDict: [] as Array<Base.ComboBoxItem> | undefined,
    stockActionTypeDict: [] as Array<Base.ComboBoxItem> | undefined,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Report.EndProductStockActionLogStatisticsResponse, Report.EndProductStockActionLogStatisticsRequest>({
  api: EndProductStockActionLogStatisticsApi.query,
  rowKey: row => `${row.spuId}|${row.degreesType}`,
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
      key: 'supplierCode',
      title: '供应商代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.supplierCode;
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
      fixed: 'left',
      render: row => {
        return row.spuCode;
      },
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.spuName;
      },
    },
    {
      key: 'stock',
      title: '库存',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.stock;
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row, StockActionStatisticsLogTypeEnum.Stock)}>
            {{ default: () => row.stock }}
          </QButton>
        );
      },
    },
  ],
  form: {
    uniqueValues: [],
    createdOnStart: prevMonthDate(3),
    createdOnEnd: endOfDay(),
    spuId: null,
    type: null,
    degreesType: null,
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
      type: 'DatePicker',
      field: ['createdOnStart', 'createdOnEnd'],
      label: '出入库时间',
    },
  ],
});
const skuInfoViewRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
};
const showSkuInfoView = (row: Report.EndProductStockActionLogStatisticsResponse, type: string) => {
  let request: Report.EndProductStockActionLogStatisticsRequest = JSON.parse(JSON.stringify(form.value));
  request.type = type;
  request.spuId = row.spuId;
  request.degreesType = row.degreesType;
  EndProductStockActionLogStatisticsApi.getSkuInfos(request).then(res => {
    let skuInfoRequest: Base.SkuInfoViewRequest = { skuInfos: res.data, productType: ProductTypeEnum.EndProduct };
    skuInfoViewRef.value.openDialog(skuInfoRequest);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '成品出入库记录统计', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportFixedEndProductStockActionLogStatisticsExcel = async () => {
  EndProductStockActionLogStatisticsApi.exportFixedEndProductStockActionLogStatistics(form.value);
};
onMounted(async () => {
  state.enterStockBusinessTypeDict?.forEach(x => {
    tableColumns.value.push({
      key: x.value,
      title: () => dictionaryStore.getLabel('EnterStockBusinessType', x.value),
      width: 170,
      align: 'center',
      exportRender(row) {
        return row.dynamics?.[x.value];
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row, x.value)}>
            {row.dynamics?.[x.value]}
          </QButton>
        );
      },
    });
  });
  state.leaveStockBusinessTypeDict?.forEach(x => {
    tableColumns.value.push({
      key: x.value,
      title: () => dictionaryStore.getLabel('LeaveStockBusinessType', x.value),
      width: 170,
      align: 'center',
      exportRender(row) {
        return row.dynamics?.[x.value];
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row, x.value)}>
            {row.dynamics?.[x.value]}
          </QButton>
        );
      },
    });
  });
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportFixedEndProductStockActionLogStatisticsExcel">导出指定成品出入库记录统计</q-button>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
  </q-view>
</template>

<style scoped lang="scss"></style>
