<script lang="tsx" setup>
import { license } from '@/constants/license';
import { ActionEnum, ProductTypeEnum, PurchaseRequisitionOrderStatusEnum } from '@/enums';
import PurchaseRequisitionOrderApi from '@/api/purchase-requisition-order';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import { $t } from '@/locales';
import { Columns } from '@/components/table/types';
import CompanyApi from '@/api/company';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx.js';
import { useEventBus } from '@/utils/event-bus';
import { print } from '@/utils/print';
defineOptions({ name: 'PurchaseRequisitionOrder' });
useEventBus('purchase-requisition-order-change', () => refresh());
useEventBus('purchase-requisition-order-assign', () => refresh());
useEventBus('purchase-requisition-order-add-leave-stock-batch', () => refresh());
useEventBus('purchase-requisition-order-add-purchase-batch', () => refresh());
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    companies: [] as Array<BasicData.CompanyDto>,
    warehouses: [] as Array<BasicData.WarehouseDto>,
    statusDict: enumStore.getItems('PurchaseRequisitionOrderStatusEnum'),
    cancelFormShow: false,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.Accessory, uniqueValues: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<PurchaseRequisition.PurchaseRequisitionOrderDto, PurchaseRequisition.PurchaseRequisitionOrderRequest>({
  api: PurchaseRequisitionOrderApi.query,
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
        if ((!row.purchaseRequisitionOrderItems || row.purchaseRequisitionOrderItems.length <= 0) && (row.qty ?? 0) > 0) purchaseRequisitionOrderItems(row);
        return <QTable flexHeight={false} data={row.purchaseRequisitionOrderItems} rowKey={(row: Sales.LeaveWarehouseOrderItemDto) => row.id ?? 0} columns={itemColumns.value}></QTable>;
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
      key: 'operate',
      title: () => $t('common.action'),
      width: 220,
      align: 'center',
      fixed: 'left',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        const buttonGroup = [];
        buttonGroup.push(
          <QButton type="primary" size="tiny" onClick={() => showPlan(row)}>
            查看计划
          </QButton>
        );
        buttonGroup.push(
          <QButton type="primary" size="tiny" onClick={() => showBatch(row)}>
            查看批次
          </QButton>
        );
        return <NSpace>{buttonGroup}</NSpace>;
      },
    },
    {
      key: 'isAssign',
      title: '是否已分配',
      width: 120,
      align: 'center',
      fixed: 'left',
      render: row => {
        return <QSwitch value={row.isAssign} disabled />;
      },
    },
    {
      key: 'number',
      title: '申购单号',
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
    {
      key: 'serialNumber',
      title: '流水号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.serialNumber,
    },
    {
      key: 'departmentCode',
      title: '申购部门代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.departmentCode,
    },
    {
      key: 'departmentName',
      title: '申购部门名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.departmentName,
    },
    {
      key: 'companyCode',
      title: '申购公司代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyCode,
    },
    {
      key: 'companyName',
      title: '申购公司名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyName,
    },
    {
      key: 'qty',
      title: '申购数量',
      width: 100,
      align: 'center',
      render: row => {
        return row.qty;
      },
    },
    {
      key: 'deductQty',
      title: '抽仓数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'customizedQty',
      title: '订购数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'leaveStockQty',
      title: '已出货数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'oweQty',
      title: '欠数',
      width: 100,
      align: 'center',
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
        return $t(`PurchaseRequisitionOrderStatusEnum.${row.status}`);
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
    //     if (row.status == PurchaseRequisitionOrderStatusEnum.PendingHandle) {
    //       return h(
    //         QButton,
    //         {
    //           size: 'tiny',
    //           type: 'success',
    //           //licenses: license.System_PurchaseRequisitionOrder_GeneratePurchaseOrder,
    //           onClick: () => showGeneratePurchaseOrderForm(row.id),
    //         },
    //         {
    //           default: () => '分配',
    //         }
    //       );
    //     }
    //   },
    // },
  ],
  form: {
    uniqueValues: [],
    number: null,
    serialNumber: null,
    departmentId: null,
    companyId: null,
    spuId: null,
    creator: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
    status: PurchaseRequisitionOrderStatusEnum.Pending,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '申购单号',
    },
    {
      type: 'Text',
      field: 'serialNumber',
      label: '流水号',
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
const itemColumns = ref<Columns<PurchaseRequisition.PurchaseRequisitionOrderItemDto>>([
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
    key: 'qty',
    title: '申购数量',
    width: 100,
    align: 'center',
  },
  {
    key: 'deductQty',
    title: '抽仓数量',
    width: 100,
    align: 'center',
  },
  {
    key: 'customizedQty',
    title: '订购数量',
    width: 100,
    align: 'center',
  },
  {
    key: 'leaveStockQty',
    title: '已出货数量',
    width: 100,
    align: 'center',
  },
  {
    key: 'oweQty',
    title: '欠数',
    width: 100,
    align: 'center',
  },
  {
    key: 'weeklyUsage',
    title: '周用量',
    width: 100,
    align: 'center',
  },
  {
    key: 'currentQty',
    title: '现有库存',
    width: 100,
    align: 'center',
  },
  {
    key: 'purpose',
    title: '用途',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.purpose,
  },
  {
    key: 'mustDeliveryOn',
    title: '要求交期',
    width: 160,
    align: 'center',
    render: row => (row.mustDeliveryOn ? formatDateTime(row.mustDeliveryOn).slice(0, 10) : ''),
  },
  {
    key: 'deliveryAddress',
    title: '交货地点',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.deliveryAddress,
  },
  {
    key: 'deliveryOn',
    title: '预计交期',
    width: 160,
    align: 'center',
    render: row => (row.deliveryOn ? formatDateTime(row.deliveryOn).slice(0, 10) : ''),
  },
  {
    key: 'isFirst',
    title: '是否首次采购',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => {
      return <QSwitch value={row.isFirst} disabled />;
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
const cancelFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
};
const add = () => {
  routerPush({ name: 'purchase-requisition_purchase-requisition-order-detail', query: { title: '添加申购单', action: ActionEnum.ADD } });
};
const purchaseRequisitionOrderItems = (row: PurchaseRequisition.PurchaseRequisitionOrderDto) => {
  PurchaseRequisitionOrderApi.purchaseRequisitionOrderItems(row.id ?? 0).then(res => {
    row.purchaseRequisitionOrderItems = res.data;
  });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个申购单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'purchase-requisition_purchase-requisition-order-detail', query: { title: `申购单详情${row?.number ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const commit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    PurchaseRequisitionOrderApi.commit(ids).then(() => {
      window.$message?.success('提交成功!');
      refresh();
    });
  });
};
const purchaseCheck = (id?: number) => {
  action(id, (ids: Array<number>) => {
    PurchaseRequisitionOrderApi.purchaseCheck(ids).then(() => {
      window.$message?.success('审核成功!');
      refresh();
    });
  });
};
const cancel = (id?: number) => {
  action(id, () => {
    state.cancelFormShow = true;
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择申购单!');
      return undefined;
    }
  }
  callBack(ids);
};
const automaticAssign = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    PurchaseRequisitionOrderApi.automaticAssign(ids).then(() => {
      window.$message?.success('分配成功!');
      refresh();
    });
  });
};
const allCustomized = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    PurchaseRequisitionOrderApi.allCustomized(ids).then(() => {
      window.$message?.success('分配成功!');
      refresh();
    });
  });
};
const showBatch = (row: PurchaseRequisition.PurchaseRequisitionOrderDto) => {
  routerPush({ name: 'purchase-requisition_purchase-requisition-order-batch', query: { purchaseRequisitionOrderId: row.id } });
};
const showPlan = (row: PurchaseRequisition.PurchaseRequisitionOrderDto) => {
  routerPush({ name: 'purchase-requisition_purchase-requisition-order-plan', query: { purchaseRequisitionOrderId: row.id } });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '申购单列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const billPrint = (id?: number) => {
  action(id, (ids: Array<number>) => {
    // if (ids.length > 1) {
    //   window.$message?.error('只能选择一个采购单!');
    //   return;
    // }
    PurchaseRequisitionOrderApi.exportBill(ids).then(res => {
      print(res);
      refresh();
    });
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
        <n-tab v-for="item in state.statusDict" :tab="$t(`PurchaseRequisitionOrderStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button
          v-if="form.status == PurchaseRequisitionOrderStatusEnum.Pending"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Modify"
          @click="detail()"
        >
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm v-if="form.status == PurchaseRequisitionOrderStatusEnum.Pending" @positive-click="commit()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Commit">
              {{ $t('common.commit') }}
            </q-button>
          </template>
          {{ $t('common.confirmCommit') }}
        </n-popconfirm>
        <n-popconfirm v-if="form.status == PurchaseRequisitionOrderStatusEnum.PendingPurchaseCheck" @positive-click="automaticAssign()">
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_AutomaticAssign">自动分配</q-button>
          </template>
          是否自动分配?
        </n-popconfirm>
        <n-popconfirm v-if="form.status == PurchaseRequisitionOrderStatusEnum.PendingPurchaseCheck" @positive-click="allCustomized()">
          <template #trigger>
            <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_AllCustomized">全订购</q-button>
          </template>
          是否通全订购?
        </n-popconfirm>
        <n-popconfirm v-if="form.status == PurchaseRequisitionOrderStatusEnum.PendingPurchaseCheck" @positive-click="purchaseCheck()">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_PurchaseCheck">
              {{ $t('common.audit') }}
            </q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm>
        <q-button
          v-if="form.status == PurchaseRequisitionOrderStatusEnum.Pending"
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Cancel"
          @click="cancel()"
        >
          {{ $t('common.cancel') }}
        </q-button>
        <n-popconfirm @positive-click="billPrint()">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印</q-button>
          </template>
          是否打印?
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      </template>
    </q-table>
    <AuditActionForm
      ref="cancelFormRef"
      title="取消"
      :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Cancel"
      :audit-action="PurchaseRequisitionOrderApi.cancel"
      @refresh="refresh"
    ></AuditActionForm>
    <HangfireAuditActionForm
      v-model:show="state.cancelFormShow"
      title="取消"
      :licenses="license.PurchaseRequisitionOrder.System_PurchaseRequisitionOrder_Cancel"
      :ids="(form.uniqueValues as Array<number>)"
      :audit-action="PurchaseRequisitionOrderApi.cancel"
      :refresh="refresh"
    ></HangfireAuditActionForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
