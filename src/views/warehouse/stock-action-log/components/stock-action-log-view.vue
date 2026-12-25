<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import SpuApi from '@/api/spu';
import StockActionLogApi from '@/api/stock-action-log';
import StoreApi from '@/api/store';
import SupplierApi from '@/api/supplier';
import WarehouseApi from '@/api/warehouse';
import { Columns } from '@/components/table/types';
import { ActionEnum, EntityTypeEnum, BusinessOrderTypeEnum, ProductTypeEnum, StockActionOrderTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useAttributeStore, useDictionaryStore, useEnumStore, useSpecAttributeStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import { exportXlsx } from '@/utils/xlsx';
import { DataTableCreateSummary } from 'naive-ui';
defineOptions({ name: 'StockActionLog' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const attributeStore = useAttributeStore();
const specAttributeStore = useSpecAttributeStore();
const initData = () => {
  let data = {
    warehouses: [] as BasicData.WarehouseDto[],
    suppliers: [] as BasicData.SupplierDto[],
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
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
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  isLoad: true,
});
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueKeys: [], code: null },
  isLoad: true,
});
const getColumns = () => {
  let columns: Columns<Warehouse.StockActionLogDto> = [];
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
      //vif: () => props.productType != ProductTypeEnum.Accessory,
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
      key: 'customerGroupCode',
      title: '客户组代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerGroupCode,
    },
    {
      key: 'customerGroupName',
      title: '客户组名称',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerGroupName,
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
      key: 'finisher',
      title: '操作人',
      width: 100,
      align: 'center',
    },
    {
      key: 'finishedTime',
      title: '出入库时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.finishedTime),
    }
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form, updateForm } = useTable<Warehouse.StockActionLogDto, Warehouse.StockActionLogRequest>({
  api: StockActionLogApi.query,
  rowKey: row => `${row.stockActionOrderType}|${row.stockActionOrderId}|${row.skuId}|${row.warehouseId}`,
  tableColumns: getColumns(),
  form: {
    uniqueKeys: [],
    productType: props.productType,
    stockActionOrderType: null,
    stockActionOrderNumber: null,
    relationType: null,
    businessType: null,
    storeId: null,
    customerGroupId: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    specAttributes: null,
    creator: null,
    finishedTimeStart: prevMonthDate(3),
    finishedTimeEnd: endOfDay(),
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
          renderLabel: (option: BasicData.StoreDto) => `${option.code}(${option.name})`,
        };
      },
    },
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
      type: 'Text',
      field: 'creator',
      label: '操作人',
    },
    {
      type: 'DatePicker',
      field: ['finishedTimeStart', 'finishedTimeEnd'],
      label: '出入库时间',
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Warehouse.StockActionLogDto> = pageData => {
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
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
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
const detail = (row: Warehouse.StockActionLogDto) => {
  if (row.stockActionOrderNumber) {
    if (row.stockActionOrderType == StockActionOrderTypeEnum.EnterStockOrder) {
      routerPush({ name: 'warehouse_enter-stock-order-detail', query: { title: `入库单详情${row.stockActionOrderNumber}`, id: row.stockActionOrderId, action: ActionEnum.DETAIL } });
    } else {
      routerPush({ name: 'warehouse_leave-stock-order-detail', query: { title: `出库单详情${row.stockActionOrderNumber}`, id: row.stockActionOrderId, action: ActionEnum.DETAIL } });
    }
  }
};
// const orderDetail = (row: Warehouse.StockActionLogDto) => {
//   if (row.businessOrderNumber) {
//     if (row.businessOrderType == BusinessOrderTypeEnum.InventoryOrder) {
//       routerPush({ name: 'warehouse_inventory-order-detail', query: { title: `盘点单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     } else if (row.businessOrderType == BusinessOrderTypeEnum.BulkOrder) {
//       routerPush({ name: 'sales_bulk-order-detail', query: { title: `批量订单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     } else if (row.businessOrderType == BusinessOrderTypeEnum.RetailOrder) {
//       routerPush({ name: 'sales_retail-order-detail', query: { title: `散镜订单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     } else if (row.businessOrderType == BusinessOrderTypeEnum.CustomizedOrder) {
//       routerPush({ name: 'sales_customized-order-detail', query: { title: `订购单详情${row.businessOrderNumber}`, id: row.businessOrderId, action: ActionEnum.DETAIL } });
//     }
//   }
// };
const exportExcel = async () => {
  exportXlsx({ fileName: '出入库记录列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" :summary="summaryColumns">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
