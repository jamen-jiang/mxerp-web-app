<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import LeaveWarehouseOrderApi from '@/api/leave-warehouse-order';
import { Columns } from '@/components/table/types';
import { license } from '@/constants/license';
import { ActionEnum, ProductTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useEnumStore } from '@/store/modules';
import { endOfDay, formatDateTime, prevMonthDate } from '@/utils/date';
import { print } from '@/utils/print';
import BatchModifyCreationTimeForm from './batch-modify-creation-time-form.vue';
import ExportForm from './export-form.vue';
// import LeaveWarehouseOrderForm from './leave-warehouse-order-form.vue';
// import AddLeaveWarehouseOrderItemForm from './add-leave-warehouse-order-item-form.vue';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { DataTableCreateSummary } from 'naive-ui';
defineOptions({ name: 'LeaveWarehouseOrder' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    leaveWarehouseOrderTypeDict: enumStore.getItems('LeaveWarehouseOrderTypeEnum'),
    businessOrderTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.LeaveWarehouseOrderDto, Sales.LeaveWarehouseOrderRequest>({
  api: LeaveWarehouseOrderApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      type: 'expand',
      width: 30,
      fixed: 'left',
      renderExpand: row => {
        if ((!row.leaveWarehouseOrderItems || row.leaveWarehouseOrderItems.length <= 0) && (row.qty ?? 0) > 0) leaveWarehouseOrderItems(row);
        return <QTable flexHeight={false} data={row.leaveWarehouseOrderItems} rowKey={(row: Sales.LeaveWarehouseOrderItemDto) => row.id ?? 0} columns={itemColumns.value}></QTable>;
      },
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
      key: 'isPrinted',
      title: '是否打印',
      width: 80,
      align: 'center',
      fixed: 'left',
      render: row => {
        return <QSwitch value={row.isPrinted} disabled />;
      },
    },
    {
      key: 'type',
      title: '类型',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return $t(`LeaveWarehouseOrderTypeEnum.${row.type}`);
      },
    },
    {
      key: 'statementNumber',
      title: '对账单号',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.statementNumber,
    },
    {
      key: 'number',
      title: '出仓单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => detail(row.id)}>
            {row.number}
          </QButton>
        );
      },
    },
    // {
    //   key: 'serialNumber',
    //   title: '流水号',
    //   width: 170,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   fixed: 'left',
    //   render: row => row.serialNumber,
    // },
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
      key: 'sendCompanyName',
      title: '发货公司',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.sendCompanyName,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'sender',
      title: '发货人',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.sender,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'senderTelephone',
      title: '发货人电话',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.senderTelephone,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'sendArea',
      title: '发货地区',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.sendArea,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'sendAddress',
      title: '发货地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.sendAddress,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'deliveryCompanyName',
      title: '收货公司',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.deliveryCompanyName,
    },
    {
      key: 'deliveryer',
      title: '收货人',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.deliveryer,
    },
    {
      key: 'deliveryerTelephone',
      title: '收货人电话',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.deliveryerTelephone,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'deliveryArea',
      title: '收货人地区',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.deliveryArea,
    },
    {
      key: 'deliveryAddress',
      title: '收货地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.deliveryAddress,
      vif: () => props.productType == ProductTypeEnum.Accessory,
    },
    {
      key: 'qty',
      title: '出仓数量',
      width: 100,
      align: 'center',
      render: row => {
        return row.qty;
      },
    },
    {
      key: 'money',
      title: '金额',
      width: 100,
      align: 'center',
      render: row => {
        return row.money;
      },
    },
    {
      key: 'creator',
      title: '开单人',
      width: 100,
      align: 'center',
    },
    {
      key: 'creationTime',
      title: '开单时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'printer',
      title: () => $t('Common.Printer'),
      width: 100,
      align: 'center',
    },
    {
      key: 'printedTime',
      title: () => $t('Common.PrintedTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.printedTime),
    },
  ],
  form: {
    uniqueKeys: [],
    productType: props.productType,
    type: null,
    number: null,
    // serialNumber: null,
    customerGroupId: null,
    relationType: null,
    leaveStockBatchNumber: null,
    relationNumber: null,
    relationCustomerOrderNumber: null,
    relationCustomerPONumber: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    isPrinted: null,
  },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'type',
      label: '类型',
      componentProps() {
        return { options: state.leaveWarehouseOrderTypeDict };
      },
    },
    {
      type: 'Text',
      field: 'number',
      label: '出仓单号',
    },
    // {
    //   type: 'Text',
    //   field: 'serialNumber',
    //   label: '流水号',
    // },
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
      type: 'Text',
      field: 'leaveStockBatchNumber',
      label: '出库批次号',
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
    {
      type: 'Text',
      field: 'relationNumber',
      label: '关联号',
    },
    {
      type: 'Text',
      field: 'relationCustomerOrderNumber',
      label: '关联客户单号',
    },
    {
      type: 'Text',
      field: 'relationCustomerPONumber',
      label: '关联客户PO号',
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
      type: 'Radio',
      field: 'isPrinted',
      label: '是否打印',
    },
  ],
});
const itemColumns = ref<Columns<Sales.LeaveWarehouseOrderItemDto>>([
  {
    key: 'key',
    title: () => $t('common.index'),
    align: 'center',
    width: 50,
    fixed: 'left',
    render: (_, index) => {
      return index + 1;
    },
  },
  {
    key: 'leaveStockBatchNumber',
    title: '出库批次号',
    width: 170,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    fixed: 'left',
    render: row => {
      return (
        <QButton text type="primary" onClick={() => leaveStockBatchDetail(row)}>
          {row.leaveStockBatchNumber}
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
    key: 'relationNumber',
    title: '关联号',
    width: 170,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    fixed: 'left',
    render: row => {
      return (
        <QButton text type="primary" onClick={() => businessOrderDetail(row)}>
          {row.relationNumber}
        </QButton>
      );
    },
  },
  {
    key: 'relationCustomerOrderNumber',
    title: '关联客户单号',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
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
    key: 'salesSpuCode',
    title: '销售产品代码',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.salesSpuCode,
  },
  {
    key: 'salesSpuName',
    title: '销售产品名称',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.salesSpuName,
  },
  {
    key: 'spuCode',
    title: '产品代码',
    width: 150,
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
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => {
      return row.spuName;
    },
  },
  {
    key: 'warehouseCode',
    title: '仓库代码',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => {
      return row.warehouseCode;
    },
  },
  {
    key: 'warehouseName',
    title: '仓库名称',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => {
      return row.warehouseName;
    },
  },
  {
    key: 'qty',
    title: '出仓数量',
    width: 100,
    align: 'center',
  },
  {
    key: 'price',
    title: '价格',
    width: 100,
    align: 'center',
  },
  {
    key: 'currencyCode',
    title: '币种',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => {
      return row.currencyCode;
    },
  },
  {
    key: 'remark',
    title: () => $t('Common.Remark'),
    width: 250,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
]);
const summaryColumns: DataTableCreateSummary<Sales.BulkOrderItemDto> = pageData => {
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
const exportFormRef = ref();
const batchModifyCreationTimeFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const add = () => {
  routerPush({ name: 'sales_leave-warehouse-order-detail', query: { title: '添加出仓单', action: ActionEnum.ADD, productType: props.productType } });
};
const businessOrderDetail = (row: Sales.LeaveWarehouseOrderItemDto) => {
  // if (row.businessOrderType == BusinessOrderTypeEnum.BulkOrder) {
  //   routerPush({ name: 'sales_bulk-order-detail', query: { title: `批量订单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
  // } else if (row.businessOrderType == BusinessOrderTypeEnum.CustomizedOrder) {
  //   routerPush({ name: 'sales_customized-order-detail', query: { title: `订购单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
  // } else if (row.businessOrderType == BusinessOrderTypeEnum.RetailOrder) {
  //   routerPush({ name: 'sales_retail-order-detail', query: { title: `散镜订单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
  // }
};
const leaveStockBatchDetail = (row: Sales.LeaveWarehouseOrderItemDto) => {
  // routerPush({
  //   name: 'warehouse_leave-stock-order-detail',
  //   query: { title: `出库单详情${row?.leaveStockOrderNumber ?? ''}`, id: row?.leaveStockOrderId, action: ActionEnum.DETAIL },
  // });
};
const leaveWarehouseOrderItems = (row: Sales.LeaveWarehouseOrderDto) => {
  LeaveWarehouseOrderApi.leaveWarehouseOrderItems(row.id ?? 0).then(res => {
    row.leaveWarehouseOrderItems = res.data;
  });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个出仓单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'sales_leave-warehouse-order-detail', query: { title: `出仓单详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const batchModifyCreationTime = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    batchModifyCreationTimeFormRef.value.openDialog(ids);
  });
};
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    LeaveWarehouseOrderApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择出仓单!');
      return undefined;
    }
  }
  callBack(ids);
};
const billPrint = (id?: number) => {
  action(id, (ids: Array<number>) => {
    LeaveWarehouseOrderApi.exportBill(ids).then(res => {
      print(res);
      refresh();
    });
  });
};
const invoiceBillPrint = (isShowTitle?: boolean) => {
  action(undefined, (ids: Array<number>) => {
    LeaveWarehouseOrderApi.exportInvoiceBill(ids, isShowTitle ?? false).then(res => {
      print(res);
      refresh();
    });
  });
};
const invoiceBillExport = (isShowTitle?: boolean) => {
  action(undefined, (ids: Array<number>) => {
    LeaveWarehouseOrderApi.exportInvoiceBillExcelReport(ids, isShowTitle ?? false);
  });
};
const showExportForm = () => {
  exportFormRef.value.openDialog();
};
const exportExcel = async () => {
  exportXlsx({ fileName: '出仓单列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps" :summary="summaryColumns">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_Modify" @click="detail()">
          {{ $t('common.modify') }}
        </q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_BatchModifyCreationTime" @click="batchModifyCreationTime()">
          批量更新创建时间
        </q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <n-popconfirm @positive-click="billPrint()">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印出仓单</q-button>
          </template>
          是否打印出仓单?
        </n-popconfirm>
        <n-popconfirm :show-icon="false" positive-text="是" negative-text="否" @positive-click="invoiceBillPrint(true)" @negative-click="invoiceBillPrint()">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印发票</q-button>
          </template>
          是否显示公司名称上款
        </n-popconfirm>
        <n-popconfirm :show-icon="false" positive-text="是" negative-text="否" @positive-click="invoiceBillExport(true)" @negative-click="invoiceBillExport()">
          <template #trigger>
            <q-button type="export" icon="fluent-expand-up-right-28-regular">导出发票</q-button>
          </template>
          是否显示公司名称上款
        </n-popconfirm>
        <q-button type="print" icon="fluent-print-48-regular" @click="showExportForm">打印对账单</q-button>
      </template>
    </q-table>
    <BatchModifyCreationTimeForm ref="batchModifyCreationTimeFormRef" @refresh="refresh"></BatchModifyCreationTimeForm>
    <ExportForm ref="exportFormRef"></ExportForm>
  </q-view>
</template>

<style lang="scss"></style>

<style scoped lang="scss"></style>
