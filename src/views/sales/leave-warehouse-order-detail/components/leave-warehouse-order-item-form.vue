<script lang="tsx" setup>
import { DataTableCreateSummary, NInput, NInputNumber } from 'naive-ui';
import LeaveStockBatchBillView from '@/views/common/leave-stock-batch-bill-view.vue';
import { $t } from '@/locales';
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import { ProductTypeEnum } from '@/enums';
defineOptions({ name: 'LeaveWarehouseOrderItemForm' });
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 1000,
      height: 600,
    },
    number: '',
    isShow: false,
    productType: ProductTypeEnum.EndProduct,
    leaveWarehouseOrderItems: [] as Array<Sales.LeaveWarehouseOrderItemDto>,
    customerGroupId: undefined as number | null | undefined,
    noInKeys: [] as Array<string>,
  };
  return data;
};
const state = reactive(initData());
const leaveStockBatchBillViewRef = ref();
//const retailOrderViewRef = ref();
const numberRef = ref();
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum, customerGroupId: number, noInKeys?: Array<string>) => {
  Object.assign(state, reactive(initData()));
  state.modal.show = true;
  state.modal.title = '添加出仓单项';
  state.productType = productType;
  state.customerGroupId = customerGroupId;
  state.noInKeys = noInKeys ?? [];
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.LeaveWarehouseOrderItemDto, Base.PagedResultRequestDto>({
  rowKey: row => `${row.leaveStockBatchId}|${row.salesSpuId ?? null}|${row.spuId}|${row.warehouseId}`,
  tableColumns: [
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      render: (_, index) => {
        return index + 1;
      },
      fixed: 'left',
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
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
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
      key: 'qty',
      title: '可开单数量',
      width: 100,
      align: 'center',
      fixed: 'right',
      render: row => {
        return h(NInputNumber, {
          placeholder: '',
          showButton: false,
          min: 0,
          value: row.qty,
          onUpdateValue(v) {
            row.qty = v ?? 0;
          },
        });
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 200,
      align: 'center',
      fixed: 'right',
      render: row => {
        return h(NInput, {
          placeholder: '',
          value: row.remark,
          onUpdateValue(v) {
            row.remark = v;
          },
        });
      },
    },
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'right',
      render: (_row, index) => {
        return (
          <QButton type="error" size="tiny" onClick={() => remove(index)}>
            移除
          </QButton>
        );
      },
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Sales.LeaveWarehouseOrderItemDto> = (pageData: Array<Sales.LeaveWarehouseOrderItemDto>) => {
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
const setLeaveWarehouseItems = (leaveStockBatchBills: Array<Warehouse.LeaveStockBatchBillDto>) => {
  for (let item of leaveStockBatchBills) {
    let leaveWarehouseItem: Sales.LeaveWarehouseOrderItemDto = {
      leaveStockBatchId: item.id,
      leaveStockBatchNumber: item.number,
      relationType: item.relationType,
      relationId: item.relationId,
      relationNumber: item.relationNumber,
      relationCustomerOrderNumber: item.relationCustomerOrderNumber,
      relationCustomerPONumber: item.relationCustomerPONumber,
      // customerId: item.customerId,
      // customerCode: item.customerCode,
      // customerName: item.customerName,
      // customerPayMode: item.customerPayMode,
      // parentCustomerId: item.parentCustomerId,
      // parentCustomerCode: item.parentCustomerCode,
      // parentCustomerName: item.parentCustomerName,
      // parentCustomerPayMode: item.parentCustomerPayMode,
      salesSpuId: item.salesSpuId,
      salesSpuCode: item.salesSpuCode,
      salesSpuName: item.salesSpuName,
      spuId: item.spuId,
      spuCode: item.spuCode,
      spuName: item.spuName,
      warehouseId: item.warehouseId ?? 0,
      warehouseCode: item.warehouseCode ?? '',
      warehouseName: item.warehouseName ?? '',
      qty: item.qty,
    };
    state.leaveWarehouseOrderItems.push(leaveWarehouseItem);
  }
};
const save = async () => {
  emits('save', state.leaveWarehouseOrderItems);
  closeDialog();
};
const showLeaveStockBillView = () => {
  leaveStockBatchBillViewRef.value.openDialog(state.productType, state.customerGroupId, state.noInKeys.concat(state.leaveWarehouseOrderItems.map(x => `${x.leaveStockBatchId}|${x.salesSpuId}|${x.spuId}|${x.warehouseId}`)));
};
const addOrder = async () => {
  await LeaveStockBatchApi.getBillsByNumber(state.number).then(res => {
    let isFlag = true;
    for (let item of res.data) {
      if (state.leaveWarehouseOrderItems?.find(x => `${x.leaveStockBatchId}|${x.salesSpuId}|${x.spuId}|${x.warehouseId}` == item.key)) {
        window.$message?.error(`出库批次${item.number}已存在!`);
        isFlag = false;
      }
    }
    if (isFlag) {
      setLeaveWarehouseItems(res.data);
      state.number = '';
      numberRef.value.focus();
    }
  });
};
const showScan = () => {
  state.isShow = true;
};
const remove = (rowIndex: number) => {
  state.leaveWarehouseOrderItems.splice(rowIndex, 1);
};
onMounted(() => {});
// 暴露变量
defineExpose({
  openDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false">
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">确认</q-button>
    </template>
    <q-table :data="state.leaveWarehouseOrderItems" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueKeys" :summary="summaryColumns" height="100%">
      <template #buttons>
        <q-button type="primary" icon="fluent-quiz-new-48-regular" @click="showLeaveStockBillView">选择出库批次</q-button>
        <q-button type="primary" icon="fluent:barcode-scanner-48-regular" @click="showScan">扫描添加出库批次</q-button>
      </template>
    </q-table>
    <LeaveStockBatchBillView ref="leaveStockBatchBillViewRef" @choose="setLeaveWarehouseItems"></LeaveStockBatchBillView>
    <q-modal v-model:show="state.isShow" title="扫描添加出库批次" :width="400">
      <n-form ref="ruleFormRef" :model="state" @submit.native.prevent>
        <n-grid :x-gap="10">
          <n-gi :span="24">
            <n-form-item label="出库批次号(或散镜单号)" path="number">
              <n-input ref="numberRef" v-model:value="state.number" placeholder="请输入出库批次号(或散镜单号)" autocomplete="off" @keyup.enter="addOrder" />
            </n-form-item>
          </n-gi>
        </n-grid>
      </n-form>
    </q-modal>
  </q-modal>
</template>

<style scoped lang="scss"></style>
