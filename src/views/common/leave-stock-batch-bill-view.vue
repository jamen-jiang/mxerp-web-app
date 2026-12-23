<script lang="tsx" setup>
import LeaveStockBatchItemApi from '@/api/leave-stock-batch-item';
import SalesSpuApi from '@/api/sales-spu';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import WarehouseApi from '@/api/warehouse';
import { LeaveStockBatchStatusEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
defineOptions({ name: 'LeaveStockBatchBillView' });
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const emits = defineEmits(['choose']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    salesSpus: [] as Base.ComboBoxItem[],
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    warehouses: [] as Array<BasicData.WarehouseDto>,
    businessOrderTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
    productType: ProductTypeEnum.EndProduct,
  };
  return data;
};
const state = reactive(initData());
const getBillableQty = (row: Warehouse.LeaveStockBatchItemExpandedDto) => (row.leaveStockQty ?? 0) - (row.billingQty ?? 0);
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  isLoad: true,
});
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: state.productType, uniqueKeys: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.LeaveStockBatchItemExpandedDto, Warehouse.LeaveStockBatchItemQueryRequest>({
  api: LeaveStockBatchItemApi.query,
  immediate: false,
  rowKey: row => row.uniqueKey ?? '',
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
      key: 'number',
      title: '出库批次号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.number,
    },
    {
      key: 'relationType',
      title: '关联类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.relationType ? $t(`BusinessOrderTypeEnum.${row.relationType}`) : row.relationType;
      },
    },
    {
      key: 'relationNumber',
      title: '关联单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.relationNumber,
    },
    {
      key: 'relationCustomerOrderNumber',
      title: '关联客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'relationCustomerPONumber',
      title: '关联客户PO号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'departmentName',
      title: '下单部门',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.departmentName,
      vif: () => state.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeCode,
      vif: () => state.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeName,
      vif: () => state.productType != ProductTypeEnum.Accessory,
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
      key: 'salesSpuCode',
      title: '销售产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCode,
      vif: () => state.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'customerSpuCode',
      title: '客人产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuCode,
      vif: () => state.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'customerSpuBagNumber',
      title: '客人产品镜袋编号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuBagNumber,
      vif: () => state.productType != ProductTypeEnum.Accessory,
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
      key: 'warehouseCode',
      title: '仓库代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCode,
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseName,
    },
    {
      key: 'qty',
      title: '可开单数量',
      width: 100,
      align: 'center',
      render: row => {
        return getBillableQty(row);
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
  ],
  form: {
    uniqueKeys: [],
    productType: state.productType,
    number: null,
    purchaseBatchNumber: null,
    relationType: null,
    relationId: null,
    relationItemId: null,
    relationNumber: null,
    relationCustomerOrderNumber: null,
    relationCustomerPONumber: null,
    relationOrderRef: null,
    storeId: null,
    customerGroupId: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    finishedTimeStart: null,
    finishedTimeEnd: null,
    salesSpuCode: null,
    customerSpuCode: null,
    customerSpuBagNumber: null,
    spuId: null,
    supplierId: null,
    warehouseId: null,
    noInputWorkStepId: null,
    inputWorkStepId: null,
    isPrinted: null,
    status: LeaveStockBatchStatusEnum.Finished,
    onlyBillable: true,
    notInKeys: [],
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '出库批次号',
    },
    // {
    //   type: 'Select',
    //   field: 'customerId',
    //   label: '客户',
    //   componentProps() {
    //     return {
    //       options: customerProps.options.value,
    //       valueField: 'id',
    //       onScroll: customerProps.scroll,
    //       onSearch: customerProps.search,
    //       renderLabel: (option: BasicData.CustomerResponse) => `${option.code}(${option.name})`,
    //     };
    //   },
    // },
    {
      type: 'Text',
      field: 'relationCustomerOrderNumber',
      label: '业务单客户单号',
    },
    {
      type: 'Text',
      field: 'relationCustomerPONumber',
      label: '业务单客户PO号',
    },
    {
      type: 'Text',
      field: 'relationNumber',
      label: '业务单号',
    },
    {
      type: 'Select',
      field: 'relationType',
      label: '关联类型',
      componentProps() {
        return {
          options: state.businessOrderTypeDict,
          renderLabel: (option: Base.ComboBoxItem) => $t(`BusinessOrderTypeEnum.${option.value}`),
        };
      },
    },
    // {
    //   type: 'Select',
    //   field: 'parentCustomerId',
    //   label: '父级客户',
    //   componentProps() {
    //     return {
    //       options: parentCustomerProps.options.value,
    //       valueField: 'id',
    //       onScroll: parentCustomerProps.scroll,
    //       onSearch: parentCustomerProps.search,
    //       renderLabel: (option: BasicData.CustomerResponse) => `${option.code}(${option.name})`,
    //     };
    //   },
    // },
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
        //   renderLabel: (option: BasicData.SalesLensResponse) => `${option.code}(${option.customerCode})`,
        // };
      },
    },
    {
      type: 'Text',
      field: 'customerSpuCode',
      label: '客人产品代码',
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
    {
      type: 'Text',
      field: 'creator',
      label: '创建人',
    },
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '创建时间',
    },
    {
      type: 'DatePicker',
      field: ['finishedTimeStart', 'finishedTimeEnd'],
      label: '完成时间',
    },
  ],
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum, customerGroupId?: number, notInKeys?: Array<string>) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '选择出库批次';
  state.productType = productType;
  form.value.productType = productType;
  form.value.status = LeaveStockBatchStatusEnum.Finished;
  form.value.onlyBillable = true;
  form.value.notInKeys = notInKeys ?? [];
  form.value.customerGroupId = customerGroupId ?? null;
  await init();
  await refresh();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(state.productType ?? '').then(res => {
    state.salesSpus = res.data;
  });
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
};
const save = () => {
  if (form.value.uniqueKeys.length <= 0) {
    window.$message?.error('请选择出库批次!');
    return;
  }
  const rows = data.value?.filter(x => form.value.uniqueKeys.indexOf(x.uniqueKey ?? '') != -1);
  emits('choose', rows);
  closeDialog();
};

// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false" is-default-fullscreen>
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">选择</q-button>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" height="100%"></q-table>
  </q-modal>
</template>

<style scoped lang="scss"></style>
