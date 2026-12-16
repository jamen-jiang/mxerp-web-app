<script lang="tsx" setup>
import GenerateEnterStockOrderForm from './generate-enter-stock-order-form.vue';
import { license } from '@/constants/license';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import WarehouseApi from '@/api/warehouse';
import { ActionEnum, ProductTypeEnum, PurchaseOrderStatusEnum, QtyTypeEnum } from '@/enums';
import PurchaseOrderApi from '@/api/purchase-order';
import { print } from '@/utils/print';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import SupplierApi from '@/api/supplier';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import CompanyApi from '@/api/company';
import { exportXlsx } from '@/utils/xlsx.js';
defineOptions({ name: 'PurchaseOrder' });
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
    companies: [] as Array<BasicData.CompanyDto>,
    warehouses: [] as Array<BasicData.WarehouseDto>,
    suppliers: [] as Array<BasicData.SupplierDto>,
    purchaseOrderStatusDict: enumStore.getItems('PurchaseOrderStatusEnum'),
    relationTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueValues: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Purchase.PurchaseOrderDto, Purchase.PurchaseOrderRequest>({
  api: PurchaseOrderApi.query,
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
      key: 'number',
      title: '采购单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.number;
        // return (
        //   <QButton text type="primary" onClick={() => detail(row.id)}>
        //     {row.number}
        //   </QButton>
        // );
      },
    },
    {
      key: 'serialNumber',
      title: '流水号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => detail(row.id)}>
            {row.serialNumber}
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
      fixed: 'left',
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
      render: row => row.relationNumber,
      // render: row =>
      //   h(
      //     QButton,
      //     {
      //       text: true,
      //       type: 'primary',
      //       onClick: () => businessOrderDetail(row),
      //     },
      //     {
      //       default: () => row.businessOrderNumber,
      //     }
      //   ),
    },
    {
      key: 'positionCategory',
      title: '仓位分类',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.positionCategory,
    },
    {
      key: 'positionCode',
      title: '仓位代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.positionCode,
    },
    {
      key: 'companyCode',
      title: '公司代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyCode,
    },
    {
      key: 'companyName',
      title: '公司名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyName,
    },
    {
      key: 'supplierCode',
      title: '供应商代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCode,
    },
    {
      key: 'supplierName',
      title: '供应商名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierName,
    },
    {
      key: 'skuItems',
      title: '产品列表',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.skuItems;
      },
    },
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.qty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0)}>
            {row.qty}
          </QButton>
        );
      },
    },
    {
      key: 'enterStockQty',
      title: '已入库数量',
      width: 100,
      align: 'center',
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.enterStockQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.EnterStockQty)}>
            {row.enterStockQty}
          </QButton>
        );
      },
    },
    {
      key: 'oweQty',
      title: '欠数',
      width: 100,
      align: 'center',
      render: row => {
        if (row.productType == ProductTypeEnum.Accessory) {
          return row.oweQty;
        }
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row.id ?? 0, QtyTypeEnum.OweQty)}>
            {row.oweQty}
          </QButton>
        );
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
      key: 'payMode',
      title: '支付方式',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.payMode,
    },
    {
      key: 'deliveryMode',
      title: '收货方式',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.deliveryMode,
    },
    {
      key: 'deliveryOn',
      title: '收货时间',
      width: 160,
      align: 'center',
      render: row => (row.deliveryOn ? formatDateTime(row.deliveryOn).slice(0, 10) : ''),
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
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`PurchaseOrderStatusEnum.${row.status}`);
      },
    },
    // {
    //   key: 'finishedTime',
    //   title: '完成时间',
    //   width: 160,
    //   align: 'center',
    // },
    {
      key: 'purpose',
      title: '用途',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.purpose,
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
    // {
    //   key: 'operate',
    //   title: () => $t('common.action'),
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   fixed: 'right',
    //   render: row => {
    //     if ((row.canEnterStockQty ?? 0) > 0 && row.status != PurchaseOrderStatusEnum.Pending && row.status != PurchaseOrderStatusEnum.Canceled) {
    //       return h(
    //         QButton,
    //         {
    //           size: 'tiny',
    //           type: 'success',
    //           licenses: license.PurchaseOrder.System_PurchaseOrder_GenerateEnterStockOrder,
    //           onClick: () => showGenerateEnterStockOrderForm(row.id),
    //         },
    //         {
    //           default: () => '生成入库单',
    //         }
    //       );
    //     }
    //   },
    // },
  ],
  form: {
    uniqueValues: [],
    productType: props.productType,
    number: null,
    serialNumber: null,
    relationType: null,
    companyId: null,
    supplierId: null,
    spuId: null,
    warehouseId: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    status: PurchaseOrderStatusEnum.Pending,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '采购单号',
    },
    {
      type: 'Text',
      field: 'serialNumber',
      label: '流水号',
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
      field: 'companyId',
      label: '公司',
      componentProps() {
        return {
          options: state.companies,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.CompanyDto) => `${option.code}(${option.name})`,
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
  ],
});
const generateEnterStockOrderFormRef = ref();
const skuInfoViewRef = ref();
const cancelFormRef = ref();
const unCheckFormRef = ref();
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
};
// const add = () => {
//   routerPush({ name: 'purchase_purchase-order-detail', query: { title: '添加采购单', action: ActionEnum.ADD, productType: props.productType } });
// };
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个采购单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'purchase_purchase-order-detail', query: { title: `采购单详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
// const businessOrderDetail = (row: Purchase.PurchaseOrderDto) => {
//   if (row.businessOrderType == BusinessOrderTypeEnum.BulkOrder) {
//     routerPush({ name: 'sales_bulk-order-detail', query: { title: `批量订单详情${row.businessOrderNumber}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   } else if (row.businessOrderType == BusinessOrderTypeEnum.PurchaseRequisitionOrder) {
//     routerPush({ name: 'purchase-requisition_purchase-requisition-order-detail', query: { title: `申购单详情${row.businessOrderNumber}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
//   }
// };
const check = (id?: number) => {
  action(id, (ids: Array<number>) => {
    PurchaseOrderApi.check(ids).then(() => {
      //window.$message?.success('审核成功');
      refresh();
    });
  });
};
const unCheck = (id?: number) => {
  action(id, (ids: Array<number>) => {
    unCheckFormRef.value.openDialog(ids);
    // PurchaseOrderApi.unCheck(ids).then(() => {
    //   //window.$message?.success('弃审成功');
    //   refresh();
    // });
  });
};
const cancel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    cancelFormRef.value.openDialog(ids);
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择采购单!');
      return undefined;
    }
  }
  callBack(ids);
};
const billPrint = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个采购单!');
      return;
    }
    PurchaseOrderApi.exportBill(ids[0]).then(res => {
      print(res);
      refresh();
    });
  });
};
const showGenerateEnterStockOrderForm = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个采购单!');
      return;
    }
    generateEnterStockOrderFormRef.value.openDialog(props.productType, ids[0]);
  });
};
const showSkuInfoView = (id: number, qtyType?: QtyTypeEnum) => {
  PurchaseOrderApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: props.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '采购单列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportDetailExcel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    PurchaseOrderApi.exportDetail(ids);
  });
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.status" type="card" hasDefault @update:value="refresh">
        <n-tab v-for="item in state.purchaseOrderStatusDict" :tab="$t(`PurchaseOrderStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <!-- <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.PurchaseOrder.System_PurchaseOrder_Add" @click="add">{{ $t('common.add') }}</q-button> -->
        <q-button
          v-if="form.status == PurchaseOrderStatusEnum.Pending"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.PurchaseOrder.System_PurchaseOrder_Modify"
          @click="detail()"
        >
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm v-if="form.status == PurchaseOrderStatusEnum.Pending" @positive-click="check()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseOrder.System_PurchaseOrder_Check">{{ $t('common.audit') }}</q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
        <!-- <n-popconfirm v-if="form.status == PurchaseOrderStatusEnum.Checked" @positive-click="unCheck()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-dismiss-24-regular" :licenses="license.System_PurchaseOrder_UnCheck">{{ $t('common.unAudit') }}</q-button>
          </template>
          {{ $t('common.confirmUnAudit') }}
        </n-popconfirm> -->
        <q-button
          v-if="form.status == PurchaseOrderStatusEnum.EnterStock"
          type="error"
          icon="fluent-mail-inbox-dismiss-24-regular"
          :licenses="license.PurchaseOrder.System_PurchaseOrder_UnCheck"
          @click="unCheck()"
        >
          {{ $t('common.unAudit') }}
        </q-button>
        <q-button
          v-if="form.status == PurchaseOrderStatusEnum.Pending"
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.PurchaseOrder.System_PurchaseOrder_Cancel"
          @click="cancel()"
        >
          {{ $t('common.cancel') }}
        </q-button>
        <q-button
          v-if="form.status == PurchaseOrderStatusEnum.EnterStock || form.status == PurchaseOrderStatusEnum.PartialEnterStock"
          type="success"
          icon="fluent-mail-inbox-checkmark-24-regular"
          :licenses="license.PurchaseOrder.System_PurchaseOrder_GenerateEnterStockOrder"
          @click="showGenerateEnterStockOrderForm()"
        >
          生成入库单
        </q-button>
        <n-popconfirm @positive-click="billPrint()" v-if="productType == ProductTypeEnum.Accessory">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印</q-button>
          </template>
          是否打印?
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button v-if="props.productType == ProductTypeEnum.EndProduct" type="export" icon="fluent-expand-up-right-28-regular" @click="exportDetailExcel()">导出明细</q-button>
      </template>
    </q-table>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <AuditActionForm ref="cancelFormRef" title="取消" :licenses="license.PurchaseOrder.System_PurchaseOrder_Cancel" :audit-action="PurchaseOrderApi.cancel" @refresh="refresh"></AuditActionForm>
    <AuditActionForm ref="unCheckFormRef" title="弃审" :licenses="license.PurchaseOrder.System_PurchaseOrder_UnCheck" :audit-action="PurchaseOrderApi.unCheck" @refresh="refresh"></AuditActionForm>
    <GenerateEnterStockOrderForm ref="generateEnterStockOrderFormRef"></GenerateEnterStockOrderForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
