<script lang="tsx" setup>
import { DataTableCreateSummary } from 'naive-ui';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import WarehouseApi from '@/api/warehouse';
import SpuStockActionLogApi from '@/api/spu-stock-action-log';
import { ActionEnum, BusinessOrderTypeEnum, ProductTypeEnum, StockActionOrderTypeEnum } from '@/enums';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { endOfDay, prevMonthDate } from '@/utils/date';
import SupplierApi from '@/api/supplier';
import { $t } from '@/locales';
import { Columns } from '@/components/table/types';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
import StoreApi from '@/api/store';
import CompanyApi from '@/api/company';
defineOptions({ name: 'SpuStockActionLog' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    warehouses: [] as BasicData.WarehouseResponse[],
    suppliers: [] as BasicData.SupplierResponse[],
    companies: [] as Array<BasicData.CompanyResponse>,
    enterStockBusinessTypeDict: dictionaryStore.getItems('EnterStockBusinessType'),
    leaveStockBusinessTypeDict: dictionaryStore.getItems('LeaveStockBusinessType'),
    businessTypeDict: [] as Array<Base.ComboBoxItem> | undefined,
    stockActionOrderTypeDict: enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.EnterStockOrder || x.value == BusinessOrderTypeEnum.LeaveStockOrder),
    relationTypeDict:
      props.productType == ProductTypeEnum.EndProduct
        ? enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.BulkOrder || x.value == BusinessOrderTypeEnum.RetailOrder)
        : props.productType == ProductTypeEnum.SemiProduct
          ? enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.BulkOrder)
          : enumStore.getItems('BusinessOrderTypeEnum')?.filter(x => x.value == BusinessOrderTypeEnum.PurchaseRequisitionOrder),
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
const storeProps = useSelect<BasicData.StoreResponse, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueValues: [], code: null },
  isLoad: true,
});
const getColumns = () => {
  let columns: Columns<Warehouse.SpuStockActionLogResponse> = [];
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
      key: 'stockActionOrderType',
      title: '出入库类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => $t(`StockActionOrderTypeEnum.${row.stockActionOrderType}`),
    },
    {
      key: 'stockActionOrderNumber',
      title: '出入库单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => detail(row)}>
            {row.stockActionOrderNumber}
          </QButton>
        );
      },
    },
    {
      key: 'relationType',
      title: '关联类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.relationType ? $t(`BusinessOrderTypeEnum.${row.relationType}`) : row.relationType;
      },
    },
    {
      key: 'businessType',
      title: '业务类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.stockActionOrderType == StockActionOrderTypeEnum.LeaveStockOrder) {
          return dictionaryStore.getLabel('LeaveStockBusinessType', row.businessType);
        }
        return dictionaryStore.getLabel('EnterStockBusinessType', row.businessType);
      },
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeCode,
      vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeName,
      //vif: () => props.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'companyCode',
      title: '公司代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyCode,
    },
    {
      key: 'companyName',
      title: '公司名称',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyName,
    },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.spuCode;
      },
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.spuName;
      },
    },
    {
      key: 'supplierCode',
      title: '供应商代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.supplierCode;
      },
    }
  );
  columns.push(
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
      key: 'qty',
      title: '出入库数量',
      width: 100,
      align: 'center',
      exportRender(row) {
        return row.qty;
      },
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.qty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row)}>
            {row.qty}
          </QButton>
        );
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'finishedByName',
      title: '操作人',
      width: 100,
      align: 'center',
    },
    {
      key: 'finishedOn',
      title: '出入库时间',
      width: 160,
      align: 'center',
    }
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form, updateForm } = useTable<Warehouse.SpuStockActionLogResponse, Warehouse.SpuStockActionLogRequest>({
  api: SpuStockActionLogApi.query,
  rowKey: row => `${row.productType}|${row.stockActionOrderType}|${row.stockActionOrderId}|${row.relationType}|${row.storeId}|${row.companyId}|${row.spuId}|${row.warehouseId}`,
  tableColumns: getColumns(),
  form: {
    uniqueValues: [],
    productType: props.productType,
    stockActionOrderType: null,
    stockActionOrderNumber: null,
    relationType: null,
    businessType: null,
    storeId: null,
    companyId: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    createdByName: null,
    createdOnStart: prevMonthDate(3),
    createdOnEnd: endOfDay(),
  },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'stockActionOrderType',
      label: '出入库类型',
      componentProps() {
        return { options: state.stockActionOrderTypeDict };
      },
    },
    {
      type: 'Text',
      field: 'stockActionOrderNumber',
      label: '出入库单号',
    },
    {
      type: 'Select',
      field: 'relationType',
      label: '关联类型',
      componentProps() {
        return { options: state.relationTypeDict };
      },
    },
    {
      type: 'Select',
      field: 'businessType',
      label: '业务类型',
      componentProps() {
        return { options: state.businessTypeDict };
      },
    },
    {
      type: 'Select',
      field: 'storeId',
      label: '门店',
      componentProps() {
        return {
          options: storeProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: storeProps.scroll,
          onSearch: storeProps.search,
          renderLabel: (option: BasicData.StoreResponse) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'companyId',
      label: '公司',
      componentProps() {
        return {
          options: state.companies,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.CompanyResponse) => `${option.code}(${option.name})`,
        };
      },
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
      type: 'Text',
      field: 'createdByName',
      label: '操作人',
    },
    {
      type: 'DatePicker',
      field: ['createdOnStart', 'createdOnEnd'],
      label: '出入库时间',
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Warehouse.SpuStockActionLogResponse> = pageData => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
  };
};
const skuInfoViewRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  stockActionOrderTypeChange();
};
const stockActionOrderTypeChange = (val?: string) => {
  updateForm({ businessType: null, stockActionOrderType: null });
  if (val == StockActionOrderTypeEnum.EnterStockOrder) {
    state.businessTypeDict = state.enterStockBusinessTypeDict;
  } else if (val == StockActionOrderTypeEnum.LeaveStockOrder) {
    state.businessTypeDict = state.leaveStockBusinessTypeDict;
  } else {
    state.businessTypeDict ??= [];
    Object.assign(state.businessTypeDict, state.enterStockBusinessTypeDict);
    if (state.leaveStockBusinessTypeDict) {
      state.businessTypeDict = state.businessTypeDict?.concat(state.leaveStockBusinessTypeDict);
    }
  }
};
const detail = (row: Warehouse.SpuStockActionLogResponse) => {
  if (row.stockActionOrderNumber) {
    if (row.stockActionOrderType == StockActionOrderTypeEnum.EnterStockOrder) {
      routerPush({ name: 'warehouse_enter-stock-order-detail', query: { title: `入库单详情${row.stockActionOrderNumber}`, id: row.stockActionOrderId, action: ActionEnum.DETAIL } });
    } else {
      routerPush({ name: 'warehouse_leave-stock-order-detail', query: { title: `出库单详情${row.stockActionOrderNumber}`, id: row.stockActionOrderId, action: ActionEnum.DETAIL } });
    }
  }
};
// const orderDetail = (row: Warehouse.StockActionLogResponse) => {
//   if (row.businessOrderNumber) {
//     if (row.businessOrderType == BusinessOrderTypeEnum.InventoryOrder) {
//       routerPush({ name: 'warehouse_inventory-order-detail', query: { title: `盘点单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     } else if (row.businessOrderType == BusinessOrderTypeEnum.RetailOrder) {
//       routerPush({ name: 'sales_retail-order-detail', query: { title: `散镜订单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     } else if (row.businessOrderType == BusinessOrderTypeEnum.CustomizedOrder) {
//       routerPush({ name: 'sales_customized-order-detail', query: { title: `订购单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     } else if (row.businessOrderType == BusinessOrderTypeEnum.BulkOrder) {
//       routerPush({ name: 'sales_bulk-order-detail', query: { title: `批量订单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     }
//   }
// };
const showSkuInfoView = (row: Warehouse.SpuStockActionLogResponse) => {
  // if (row.stockActionOrderType == BusinessOrderTypeEnum.LeaveStockOrder) {
  //   LeaveStockOrderApi.getSkuInfos(row.stockActionOrderId ?? 0).then(res => {
  //     const request: Base.SkuInfoViewRequest = { productType: row.productType, skuInfos: res.data };
  //     skuInfoViewRef.value.openDialog(request);
  //   });
  // } else {
  //   EnterStockOrderApi.getSkuInfos(row.stockActionOrderId ?? 0).then(res => {
  //     const request: Base.SkuInfoViewRequest = { productType: row.productType, skuInfos: res.data };
  //     skuInfoViewRef.value.openDialog(request);
  //   });
  // }
  SpuStockActionLogApi.getSkuInfos(
    row.productType ?? '',
    row.stockActionOrderType ?? '',
    row.stockActionOrderId ?? 0,
    row.relationType,
    row.storeId,
    row.companyId,
    row.spuId ?? 0,
    row.warehouseId ?? 0
  ).then(res => {
    const request: Base.SkuInfoViewRequest = { productType: row.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '产品出入库记录列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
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
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
  </q-view>
</template>

<style scoped lang="scss"></style>
