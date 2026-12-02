<script lang="tsx" setup>
import SkuInfoView from '@/views/common/sku-info-view.vue';
import WarehouseApi from '@/api/warehouse';
import SpuStockActionLogStatisticsApi from '@/api/spu-stock-action-log-statistics';
import { useDictionaryStore } from '@/store/modules/dictionary';
import { endOfDay, prevMonthDate } from '@/utils/date';
import { ProductTypeEnum, StockActionStatisticsLogTypeEnum } from '@/enums';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
defineOptions({ name: 'SpuStockActionLogStatistics' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const dictionaryStore = useDictionaryStore();
const initData = () => {
  let data = {
    warehouses: [] as BasicData.WarehouseResponse[],
    enterStockBusinessTypeDict: dictionaryStore.getItems('EnterStockBusinessType'),
    leaveStockBusinessTypeDict: dictionaryStore.getItems('LeaveStockBusinessType'),
    statisticsReportCustomerConfigDict:
      props.productType == ProductTypeEnum.EndProduct ? dictionaryStore.getItems('EndProductStatisticsReportCustomerConfig') : dictionaryStore.getItems('SemiProductStatisticsReportCustomerConfig'),
    businessTypeDict: [] as Array<Base.ComboBoxItem> | undefined,
    stockActionTypeDict: [] as Array<Base.ComboBoxItem> | undefined,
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
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Report.SpuStockActionLogStatisticsResponse, Report.SpuStockActionLogStatisticsRequest>({
  api: SpuStockActionLogStatisticsApi.query,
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
      key: 'warehouseCode',
      title: '仓库代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.warehouseCode;
      },
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.warehouseName;
      },
    },
    {
      key: 'opening',
      title: '期初库存',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.opening;
      },
      render: row => {
        if (props.productType == ProductTypeEnum.Accessory) {
          return row.opening;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, StockActionStatisticsLogTypeEnum.Opening)}>
            {row.opening}
          </QButton>
        );
      },
    },
    {
      key: 'ending',
      title: '期末库存',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.ending;
      },
      render: row => {
        if (props.productType == ProductTypeEnum.Accessory) {
          return row.ending;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, StockActionStatisticsLogTypeEnum.Ending)}>
            {row.ending}
          </QButton>
        );
      },
    },
  ],
  form: {
    uniqueValues: [],
    productType: props.productType,
    type: null,
    spuId: null,
    warehouseId: null,
    createdOnStart: prevMonthDate(3),
    createdOnEnd: endOfDay(),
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
const showSkuInfoView = (spuId: number, warehouseId: number, type: string) => {
  let request: Report.SpuStockActionLogStatisticsRequest = JSON.parse(JSON.stringify(form.value));
  request.productType = props.productType;
  request.type = type;
  request.spuId = spuId;
  request.warehouseId = warehouseId;
  SpuStockActionLogStatisticsApi.getSkuInfos(request).then(res => {
    let request: Base.SkuInfoViewRequest = { productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = () => {
  exportXlsx({ fileName: '产品出入库记录统计报表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportDetailExcel = () => {
  SpuStockActionLogStatisticsApi.exportDetail(form.value);
};
const load = async () => {
  //Object.assign(state, initData());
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
        if (props.productType == ProductTypeEnum.Accessory) {
          return row.dynamics?.[x.value];
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, x.value)}>
            {row.dynamics?.[x.value]}
          </QButton>
        );
      },
    });
  });
  state.statisticsReportCustomerConfigDict?.forEach(x => {
    tableColumns.value.push({
      key: x.value,
      title: () => dictionaryStore.getLabel(props.productType == ProductTypeEnum.EndProduct ? 'EndProductStatisticsReportCustomerConfig' : 'SemiProductStatisticsReportCustomerConfig', x.value),
      width: 170,
      align: 'center',
      exportRender(row) {
        return row.dynamics?.[x.value];
      },
      render: row => {
        if (props.productType == ProductTypeEnum.Accessory) {
          return row.dynamics?.[x.value];
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, x.value)}>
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
        if (props.productType == ProductTypeEnum.Accessory) {
          return row.dynamics?.[x.value];
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.spuId ?? 0, row.warehouseId ?? 0, x.value)}>
            {row.dynamics?.[x.value]}
          </QButton>
        );
      },
    });
  });
  await init();
};
onMounted(async () => {
  await load();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel">{{ '导出明细' }}</q-button>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
  </q-view>
</template>
<style lang="scss"></style>

<style scoped lang="scss"></style>
