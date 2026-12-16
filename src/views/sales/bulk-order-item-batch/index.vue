<script lang="tsx" setup>
import BulkOrderItemApi from '@/api/bulk-order-item';
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import PurchaseBatchApi from '@/api/purchase-batch';
import { license } from '@/constants/license';
import { ActionEnum, BulkOrderStatusEnum, BusinessOrderTypeEnum, LeaveStockBatchStatusEnum, ProductTypeEnum, PurchaseBatchStatusEnum, QtyTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useTabStore } from '@/store/modules';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import { useRoute } from 'vue-router';
import GenerateLeaveStockBatchForm from './components/generate-leave-stock-batch-form.vue';
import GeneratePurchaseBatchForm from './components/generate-purchase-batch-form.vue';
import dayjs from 'dayjs';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'BulkOrderItemBatch' });
const dictionaryStore = useDictionaryStore();
const route = useRoute();
const tabStore = useTabStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    key: 0,
    bulkOrderItemId: route.query.bulkOrderItemId as unknown as number,
    productType: route.query.productType as string,
    bulkOrderItem: {} as Sales.BulkOrderItemQueryDto,
    leaveStockBatchs: [] as Array<Warehouse.LeaveStockBatchDto>,
    purchaseBatchs: [] as Array<Purchase.PurchaseBatchDto>,
    salesSpu: {} as BasicData.SalesSpuDto,
    skus: [] as Array<Base.BasicSkuDto>,
  };
  return data;
};
const state = reactive(initData());
const skuInfoViewRef = ref();
const leaveStockBatchCancelFormRef = ref();
const purchaseBatchCancelFormRef = ref();
const generateLeaveStockBatchFormRef = ref();
const generatePurchaseBatchFormRef = ref();
const leaveStockBatchTable = reactive(
  useTable<Warehouse.LeaveStockBatchDto, Warehouse.LeaveStockBatchRequest>({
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
              {row.number}
            </QButton>
          );
        },
      },
      {
        key: 'outDepartmentName',
        title: 'Out',
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => row.currentLeaveStockBatchTracking?.outDepartmentName,
      },
      {
        key: 'inDepartmentName',
        title: 'In',
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => row.currentLeaveStockBatchTracking?.inDepartmentName,
      },
      {
        key: 'workStepName',
        title: '工序',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => row.currentLeaveStockBatchTracking?.workStepName,
      },
      {
        key: 'reason',
        title: '扫描原因',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => row.currentLeaveStockBatchTracking?.reason,
      },
      {
        key: 'workStepCreationTime',
        title: '操作时间',
        width: 160,
        align: 'center',
        render: row => (!row.currentLeaveStockBatchTracking?.creationTime ? '' : dayjs(row.currentLeaveStockBatchTracking?.creationTime).format('YYYY-MM-DD HH:mm:ss:SSS')),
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
        key: 'salesSpuName',
        title: '销售产品名称',
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => row.salesSpuName,
        vif: () => state.productType != ProductTypeEnum.Accessory,
      },
      {
        key: 'salesSpuDescription',
        title: '销售产品描述',
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => row.salesSpuDescription,
        vif: () => state.productType != ProductTypeEnum.Accessory,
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
          return (
            <QButton text type="primary" onClick={() => showLeaveStockBatchSkuInfoView(row.id ?? 0)}>
              {row.qty}
            </QButton>
          );
        },
      },
      {
        key: 'qty',
        title: '已出货数量',
        width: 100,
        align: 'center',
        render: row => {
          return (
            <QButton text type="primary" onClick={() => showLeaveStockBatchSkuInfoView(row.id ?? 0, QtyTypeEnum.LeaveStockQty)}>
              {row.leaveStockQty}
            </QButton>
          );
        },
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
          return $t(`LeaveStockBatchStatusEnum.${row.status}`);
        },
      },
      {
        key: 'finishedTime',
        title: '完成时间',
        width: 160,
        align: 'center',
        render: row => formatDateTime(row.finishedTime),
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
      {
        key: 'operate',
        title: () => $t('common.action'),
        width: 220,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        fixed: 'right',
        render: row => {
          return row.status == LeaveStockBatchStatusEnum.Pending ? (
            <QButton type="error" size="tiny" licenses={license.LeaveStockBatch.System_LeaveStockBatch_Cancel} onClick={() => cancelLeaveStockBatch(row.id ?? 0)}>
              取消
            </QButton>
          ) : (
            ''
          );
        },
      },
    ],
  })
);
const purchaseBatchTable = reactive(
  useTable<Purchase.PurchaseBatchDto, Purchase.PurchaseBatchRequest>({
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
        title: '采购批次号',
        width: 170,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        fixed: 'left',
        render: row => {
          return (
            <QButton text type="primary" onClick={() => purchaseBatchDetail(row)}>
              {row.number}
            </QButton>
          );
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
        vif: () => state.productType != ProductTypeEnum.Accessory,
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
        vif: () => state.productType != ProductTypeEnum.Accessory,
      },
      {
        key: 'salesSpuDescription',
        title: '销售产品描述',
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => row.salesSpuDescription,
        vif: () => state.productType != ProductTypeEnum.Accessory,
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
          return (
            <QButton text type="primary" onClick={() => showPurchaseBatchSkuInfoView(row.id ?? 0)}>
              {row.qty}
            </QButton>
          );
        },
      },
      {
        key: 'purchaseQty',
        title: '采购数量',
        width: 100,
        align: 'center',
        render: row => {
          return (
            <QButton text type="primary" onClick={() => showPurchaseBatchSkuInfoView(row.id ?? 0, QtyTypeEnum.PurchaseQty)}>
              {row.purchaseQty}
            </QButton>
          );
        },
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
          return $t(`PurchaseBatchStatusEnum.${row.status}`);
        },
      },
      {
        key: 'finishedTime',
        title: '完成时间',
        width: 160,
        align: 'center',
        render: row => formatDateTime(row.finishedTime),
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
      {
        key: 'operate',
        title: () => $t('common.action'),
        width: 220,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        fixed: 'right',
        render: row => {
          return row.status == PurchaseBatchStatusEnum.Pending ? (
            <QButton type="error" size="tiny" licenses={license.PurchaseBatch.System_PurchaseBatch_Cancel} onClick={() => cancelPurchaseBatch(row.id ?? 0)}>
              取消
            </QButton>
          ) : (
            ''
          );
        },
      },
    ],
  })
);
const detail = async () => {
  await BulkOrderItemApi.detail(state.bulkOrderItemId).then(res => {
    state.bulkOrderItem = res.data;
  });
};
const initLeaveStockBatchs = async () => {
  await LeaveStockBatchApi.getByRelation(BusinessOrderTypeEnum.BulkOrder, state.bulkOrderItem.bulkOrderId ?? 0, state.bulkOrderItem.id).then(res => {
    state.leaveStockBatchs = res.data;
  });
};
const initPurchaseBatchs = async () => {
  await PurchaseBatchApi.getByRelation(BusinessOrderTypeEnum.BulkOrder, state.bulkOrderItem.bulkOrderId ?? 0, state.bulkOrderItem.id).then(res => {
    state.purchaseBatchs = res.data;
  });
};
const leaveStockBatchDetail = (row: Warehouse.LeaveStockBatchDto) => {
  routerPush({ name: 'warehouse_leave-stock-batch-detail', query: { title: `出库批次详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
};
const purchaseBatchDetail = (row: Purchase.PurchaseBatchDto) => {
  routerPush({ name: 'purchase_purchase-batch-detail', query: { title: `采购批次详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
};
const showLeaveStockBatchSkuInfoView = (id: number, qtyType?: QtyTypeEnum) => {
  LeaveStockBatchApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: state.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const showPurchaseBatchSkuInfoView = (id: number, qtyType?: QtyTypeEnum) => {
  PurchaseBatchApi.getSkuInfos(id).then(res => {
    const request: Base.SkuInfoViewRequest = { qtyType, productType: state.productType, skuInfos: res.data };
    skuInfoViewRef.value.openDialog(request);
  });
};
const cancelLeaveStockBatch = (id: number) => {
  leaveStockBatchCancelFormRef.value.openDialog([id]);
};
const cancelPurchaseBatch = (id: number) => {
  purchaseBatchCancelFormRef.value.openDialog([id]);
};
const showGenerateLeaveStockBatchForm = () => {
  generateLeaveStockBatchFormRef.value.openDialog(state.productType, state.bulkOrderItem, state.purchaseBatchs);
};
const showGeneratePurchaseBatchForm = () => {
  generatePurchaseBatchFormRef.value.openDialog(state.productType, state.bulkOrderItem);
};
onMounted(async () => {
  await detail();
  await initLeaveStockBatchs();
  await initPurchaseBatchs();
});
</script>

<template>
  <q-view is-scroll>
    <n-form ref="ruleFormRef" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="订单号">
            <n-input disabled :value="state.bulkOrderItem.number ?? ''" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户单号">
            <n-input disabled :value="state.bulkOrderItem.customerOrderNumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="公司订单编号">
            <n-input disabled :value="state.bulkOrderItem.orderRef" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户PO号">
            <n-input disabled :value="state.bulkOrderItem.customerPONumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户流水号">
            <n-input disabled :value="state.bulkOrderItem.customerSerialNumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="运输方式">
            <n-input disabled :value="dictionaryStore.getLabel('TransportWay', state.bulkOrderItem.transportWay)" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品代码">
            <n-input disabled :value="state.bulkOrderItem.salesSpuCode" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品名称">
            <n-input disabled :value="state.bulkOrderItem.salesSpuName" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="订单备注">
            <n-input disabled :value="state.bulkOrderItem.bulkOrderRemark" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="备注">
            <n-input disabled :value="state.bulkOrderItem.remark" placeholder="" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="6">
          <n-form-item label="销售数量">
            <n-input-number disabled :value="state.bulkOrderItem.qty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="抽仓数量">
            <n-input-number disabled :value="state.bulkOrderItem.deductQty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="订购数量">
            <n-input-number disabled :value="state.bulkOrderItem.customizedQty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="已出货数量">
            <n-input-number disabled :value="state.bulkOrderItem.leaveStockQty" placeholder="" :show-button="false" />
          </n-form-item>
        </n-gi> -->
      </n-grid>
    </n-form>
    <n-tabs type="card" v-model:value="state.key">
      <n-tab-pane :name="0" :tab="`出库批次(${state.leaveStockBatchs.reduce((acc, info) => acc + (info.qty ?? 0), 0)})`" display-directive="show">
        <q-table
          :row-key="leaveStockBatchTable.rowKey"
          :data="state.leaveStockBatchs"
          :columns="leaveStockBatchTable.tableColumns"
          v-model:checked-row-keys="leaveStockBatchTable.form.uniqueValues"
          :height="300"
        >
          <!-- <template #buttons v-if="state.bulkOrderItem.status == BulkOrderStatusEnum.Delivery || state.bulkOrderItem.status == BulkOrderStatusEnum.PartialDelivered">
            <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_Add" @click="showGenerateLeaveStockBatchForm">
              {{ $t('common.add') }}
            </q-button>
          </template> -->
        </q-table>
      </n-tab-pane>
      <n-tab-pane :name="1" :tab="`采购批次(${state.purchaseBatchs.reduce((acc, info) => acc + (info.qty ?? 0), 0)})`" display-directive="show">
        <q-table
          :row-key="purchaseBatchTable.rowKey"
          :data="state.purchaseBatchs"
          :columns="purchaseBatchTable.tableColumns"
          v-model:checked-row-keys="purchaseBatchTable.form.uniqueValues"
          :height="300"
        >
          <!-- <template #buttons v-if="state.bulkOrderItem.status == BulkOrderStatusEnum.Delivery || state.bulkOrderItem.status == BulkOrderStatusEnum.PartialDelivered">
            <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.PurchaseBatch.System_PurchaseBatch_Add" @click="showGeneratePurchaseBatchForm">
              {{ $t('common.add') }}
            </q-button>
          </template> -->
        </q-table>
      </n-tab-pane>
    </n-tabs>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <AuditActionForm
      ref="leaveStockBatchCancelFormRef"
      title="取消"
      :licenses="license.LeaveStockBatch.System_LeaveStockBatch_Cancel"
      :audit-action="LeaveStockBatchApi.cancel"
      @refresh="initLeaveStockBatchs"
    ></AuditActionForm>
    <AuditActionForm
      ref="purchaseBatchCancelFormRef"
      title="取消"
      :licenses="license.PurchaseBatch.System_PurchaseBatch_Cancel"
      :audit-action="PurchaseBatchApi.cancel"
      @refresh="initPurchaseBatchs"
    ></AuditActionForm>
    <GenerateLeaveStockBatchForm
      ref="generateLeaveStockBatchFormRef"
      @refresh="
        async () => {
          await initLeaveStockBatchs();
          await detail();
        }
      "
    ></GenerateLeaveStockBatchForm>
    <GeneratePurchaseBatchForm
      ref="generatePurchaseBatchFormRef"
      @refresh="
        async () => {
          await initPurchaseBatchs();
          await detail();
        }
      "
    ></GeneratePurchaseBatchForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
