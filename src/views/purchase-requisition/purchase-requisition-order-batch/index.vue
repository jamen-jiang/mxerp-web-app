<script lang="tsx" setup>
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import PurchaseBatchApi from '@/api/purchase-batch';
import { license } from '@/constants/license';
import { ActionEnum, BusinessOrderTypeEnum, LeaveStockBatchStatusEnum, PurchaseBatchStatusEnum, PurchaseRequisitionOrderStatusEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useTabStore } from '@/store/modules';
import { useRoute } from 'vue-router';
import GenerateLeaveStockBatchForm from './components/generate-leave-stock-batch-form.vue';
// import GeneratePurchaseBatchForm from './components/generate-purchase-batch-form.vue';
import PurchaseRequisitionOrderApi from '@/api/purchase-requisition-order';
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
    purchaseRequisitionOrder: {} as PurchaseRequisition.PurchaseRequisitionOrderDto,
    leaveStockBatchs: [] as Array<Warehouse.LeaveStockBatchDto>,
    purchaseBatchs: [] as Array<Purchase.PurchaseBatchDto>,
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
          return row.qty;
        },
      },
      {
        key: 'leaveStockQty',
        title: '已出货数量',
        width: 100,
        align: 'center',
        render: row => {
          return row.leaveStockQty;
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
          return row.qty;
        },
      },
      {
        key: 'purchaseQty',
        title: '采购数量',
        width: 100,
        align: 'center',
        render: row => {
          return row.purchaseQty;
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
  await PurchaseRequisitionOrderApi.detail(route.query.purchaseRequisitionOrderId as unknown as number).then(res => {
    state.purchaseRequisitionOrder = res.data;
  });
};
const initLeaveStockBatchs = async () => {
  await LeaveStockBatchApi.getByRelation(BusinessOrderTypeEnum.PurchaseRequisitionOrder, state.purchaseRequisitionOrder.id ?? 0).then(res => {
    state.leaveStockBatchs = res.data;
  });
};
const initPurchaseBatchs = async () => {
  await PurchaseBatchApi.getByRelation(BusinessOrderTypeEnum.PurchaseRequisitionOrder, state.purchaseRequisitionOrder.id ?? 0).then(res => {
    state.purchaseBatchs = res.data;
  });
};
const leaveStockBatchDetail = (row: Warehouse.LeaveStockBatchDto) => {
  routerPush({ name: 'warehouse_leave-stock-batch-detail', query: { title: `出库批次详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
};
const purchaseBatchDetail = (row: Purchase.PurchaseBatchDto) => {
  routerPush({ name: 'purchase_purchase-batch-detail', query: { title: `采购批次详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
};
const cancelLeaveStockBatch = (id: number) => {
  leaveStockBatchCancelFormRef.value.openDialog([id]);
};
const cancelPurchaseBatch = (id: number) => {
  purchaseBatchCancelFormRef.value.openDialog([id]);
};
const showGenerateLeaveStockBatchForm = () => {
  generateLeaveStockBatchFormRef.value.openDialog(state.purchaseRequisitionOrder);
};
const showGeneratePurchaseBatchForm = () => {
  generatePurchaseBatchFormRef.value.openDialog(state.purchaseRequisitionOrder);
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
          <n-form-item label="申购单号" path="number">
            <n-input v-model:value="state.purchaseRequisitionOrder.number" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="流水号" path="serialNumber">
            <n-input v-model:value="state.purchaseRequisitionOrder.serialNumber" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="部门" path="departmentName">
            <n-input v-model:value="state.purchaseRequisitionOrder.departmentName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="公司" path="companyName">
            <n-input v-model:value="state.purchaseRequisitionOrder.companyName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注">
            <n-input disabled :value="state.purchaseRequisitionOrder.remark" placeholder="" />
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
          <template
            #buttons
            v-if="state.purchaseRequisitionOrder.status == PurchaseRequisitionOrderStatusEnum.Delivery || state.purchaseRequisitionOrder.status == PurchaseRequisitionOrderStatusEnum.PartialDelivered"
          >
            <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_Add" @click="showGenerateLeaveStockBatchForm">
              {{ $t('common.add') }}
            </q-button>
          </template>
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
    <!-- <sku-info-view ref="skuInfoViewRef"></sku-info-view> -->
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
    <!-- <GeneratePurchaseBatchForm
      ref="generatePurchaseBatchFormRef"
      @refresh="
        async () => {
          await initPurchaseBatchs();
          await detail();
        }
      "
    ></GeneratePurchaseBatchForm> -->
  </q-view>
</template>

<style scoped lang="scss"></style>
