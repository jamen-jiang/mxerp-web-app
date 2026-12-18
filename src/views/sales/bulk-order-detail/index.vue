<script lang="tsx" setup>
import BulkOrderApi from '@/api/bulk-order';
import StoreApi from '@/api/store';
import { license } from '@/constants/license';
import { ActionEnum, BulkOrderStatusEnum, ProductTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useDictionaryStore, useTabStore } from '@/store/modules';
import { emitter } from '@/utils/event-bus';
import ImageView from '@/views/common/image-view.vue';
import SkuInfoView from '@/views/common/sku-info-view.vue';
import dayjs from 'dayjs';
import { FormInst, FormRules } from 'naive-ui';
import { useRoute } from 'vue-router';
import DetailForm from './components/detail-form.vue';
defineOptions({ name: 'BulkOrderDetail' });
const route = useRoute();
const tabStore = useTabStore();
const dictionaryStore = useDictionaryStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: {
      deliveryOn: new Date(new Date().setDate(new Date().getDate() + 2)),
      outRank: 20,
      bulkOrderItems: [],
      attachments: [],
      status: BulkOrderStatusEnum.Pending,
      productType: route.query.productType as ProductTypeEnum,
    } as Sales.BulkOrderDto,
    transportWayDict: dictionaryStore.getItems('TransportWay'),
    id: route.query.id as unknown as number | undefined,
    number: route.query.number as unknown as string | undefined,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  updateValue: (val?: number) => {
    const store = storeProps.options.value.find(item => item.id == val);
    state.form.storeCode = store?.code;
    state.form.storeName = store?.name;
    state.form.customerGroupId = store?.customerGroupId;
    state.form.customerGroupCode = store?.customerGroupCode;
    state.form.customerGroupName = store?.customerGroupName;
  },
  isLoad: false,
});
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.BulkOrderItemDto, Base.PagedResultRequestDto>({
  rowKey: row => row.salesSpuId ?? 0,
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
      render: (_, index) => {
        return index + 1;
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
      key: 'customerSpuCode',
      title: '客人产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuCode,
    },
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => showSkuInfoView(row)}>
            {row.qty}
          </QButton>
        );
      },
    },
    {
      key: 'packetInfo',
      title: '包装信息',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
      key: 'operate',
      title: () => $t('common.action'),
      width: 130,
      align: 'center',
      fixed: 'right',
      render: row => {
        if (row.attachmentIds && row.attachmentIds.length > 0) {
          return (
            <QButton type="primary" size="tiny" onClick={() => showImage(row.attachmentIds!)}>
              查看镜袋图片
            </QButton>
          );
        }
      },
    },
  ],
});
const imageViewRef = ref();
const detailFormRef = ref();
const skuInfoViewRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  customerOrderNumber: [
    { required: true, message: '请输入客户单号', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  storeId: [{ type: 'number', required: true, message: '请选择门店', trigger: 'change' }],
});
const detail = async () => {
  if (state.id || state.number) {
    refresh();
    await BulkOrderApi.detail(state.id, state.number).then(res => {
      state.form = res.data;
    });
  }
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
// const check = () => {
//   if (state.id)
//     BulkOrderApi.check([state.id]).then(() => {
//       window.$message?.success('审核成功');
//       state.form.status = BulkOrderStatusEnum.Delivery;
//     });
// };
// const unCheck = () => {
//   if (state.id)
//     BulkOrderApi.unCheck([state.id]).then(() => {
//       window.$message?.success('接单弃审成功');
//       state.form.status = BulkOrderStatusEnum.Pending;
//     });
// };
// const cancel = () => {
//   if (state.id)
//     BulkOrderApi.cancel([state.id]).then(() => {
//       window.$message?.success('取消成功');
//       detail();
//     });
// };
const finish = () => {
  if (state.id)
    BulkOrderApi.finish([state.id]).then(() => {
      window.$message?.success('完成成功');
      state.form.status = BulkOrderStatusEnum.Finished;
    });
};
// const leaveStock = () => {
//   if (state.form.type != BulkOrderTypeEnum.Product) {
//     window.$message?.error('批量订单类型不是成品不能出库!');
//     return;
//   }
//   router.push({
//     path: '/StockModule/LeaveStockOrder/Detail',
//     query: { tagsViewName: `批量订单${state.form.number}出库`, action: ActionEnum.ADD, businessOrderType: LeaveStockBusinessOrderTypeEnum.BulkOrder, businessOrderId: state.form.id },
//   });
// };

const save = async () => {
  if (state.form.id) {
    await modify();
  } else {
    await add();
  }
  emitter.emit('bulk-order-change');
};

const add = async () => {
  if (!ruleFormRef.value) return;
  try {
    await ruleFormRef.value.validate();
  } catch {
    return;
  }
  if (!state.form.bulkOrderItems || state.form.bulkOrderItems.length <= 0) {
    window.$message?.error('请添加销售产品数据!');
    return;
  }
  state.form.deliveryOn = state.form.deliveryOn ? new Date(dayjs(state.form.deliveryOn).format('YYYY-MM-DD 08:00')) : undefined;
  await BulkOrderApi.add(state.form);
  window.$message?.success('添加成功!');
  await tabStore.removeActiveTab();
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  try {
    await ruleFormRef.value.validate();
  } catch {
    return;
  }
  await BulkOrderApi.modify(state.form);
  window.$message?.success('修改成功!');
  state.action = ActionEnum.DETAIL;
  await detail();
};
const showSkuInfoView = async (row: Sales.BulkOrderItemDto) => {
  let request: Base.SkuInfoViewRequest = { productType: state.form.productType, isSales: true, skuInfos: row.skuInfos };
  skuInfoViewRef.value.openDialog(request);
};
const showAddItemForm = () => {
  if (state.form.storeId) {
    detailFormRef.value.openDialog(state.form.productType, state.form.storeId, state.form.customerGroupId);
  } else {
    window.$message?.error('请选择门店');
  }
};
const showEditItemForm = () => {
  if ((form.value.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择销售产品!');
    return;
  }
  if ((form.value.uniqueKeys.length ?? 0) > 1) {
    window.$message?.error('只能选择一个销售产品!');
    return;
  }
  if (state.form.storeId) {
    const row = state.form.bulkOrderItems.find(x => x.salesSpuId == form.value.uniqueKeys[0]);
    detailFormRef.value.openDialog(state.form.productType, state.form.storeId, state.form.customerGroupId, row);
  } else {
    window.$message?.error('请选择门店!');
  }
};
const handleSaveItem = async (model: Sales.BulkOrderItemDto) => {
  if (!state.form.bulkOrderItems) state.form.bulkOrderItems = [];
  if (state.form.bulkOrderItems.indexOf(model) == -1) {
    if (state.form.bulkOrderItems.find(item => item.salesSpuId == model.salesSpuId)) {
      window.$message?.error('对应销售产品已存在!');
      return;
    }
    state.form.bulkOrderItems.push(model);
  }
  form.value.uniqueKeys = [];
  detailFormRef.value.closeDialog();
};
const handleRemoveItem = async () => {
  if ((form.value.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择销售产品!');
    return;
  }
  form.value.uniqueKeys.forEach(key => {
    let index = state.form.bulkOrderItems?.findIndex(item => item.salesSpuId == key) ?? -1;
    if (index != -1) {
      state.form.bulkOrderItems?.splice(index, 1);
    }
  });
};
const remake = () => {
  state.id = undefined;
  state.action = ActionEnum.ADD;
  state.form.id = undefined;
  state.form.number = undefined;
  state.form.status = BulkOrderStatusEnum.Pending;
  state.form.deliveryOn = new Date(new Date().setDate(new Date().getDate() + 2));
  state.form.creatorId = undefined;
  state.form.creator = undefined;
  state.form.creationTime = undefined;
};
const showImage = (attachmentIds: Array<number>) => {
  imageViewRef.value.openDialog(attachmentIds);
};
onMounted(async () => {
  await detail();
  if (state.form.storeId) {
    storeProps.updateForm({ uniqueKeys: [state.form.storeId] });
  }
  storeProps.start();
});
</script>

<template>
  <q-view isScroll :audit-logs="state.form.auditLogs">
    <template #buttons>
      <n-popconfirm @positive-click="save" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.BulkOrder.System_BulkOrder_Modify, license.BulkOrder.System_BulkOrder_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button
        type="warning"
        icon="fluent-draw-shape-24-regular"
        :licenses="license.BulkOrder.System_BulkOrder_Modify"
        @click="edit"
        v-if="state.form.status == BulkOrderStatusEnum.Pending && state.action == ActionEnum.DETAIL"
      >
        修改
      </q-button>
      <template v-if="state.action != ActionEnum.ADD">
        <!-- <n-popconfirm @positive-click="check" v-if="state.form.status == BulkOrderStatusEnum.Pending">
          <template #trigger>
            <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.BulkOrder.System_BulkOrder_Check" :disabled="state.action != ActionEnum.DETAIL">
              {{ $t('common.audit') }}
            </q-button>
          </template>
          {{ $t('common.confirmAudit') }}
        </n-popconfirm> -->
        <n-popconfirm @positive-click="finish" v-if="state.form.status == BulkOrderStatusEnum.AllDelivered || state.form.status == BulkOrderStatusEnum.OverDelivered">
          <template #trigger>
            <q-button color="#529b2e" icon="fluent-checkmark-square-24-regular" :licenses="license.BulkOrder.System_BulkOrder_Finish" :disabled="state.action != ActionEnum.DETAIL">完成</q-button>
          </template>
          是否完成?
        </n-popconfirm>
        <n-popconfirm @positive-click="remake">
          <template #trigger>
            <q-button type="primary" icon="fluent:arrow-clockwise-48-regular" :disabled="state.action != ActionEnum.DETAIL">重订</q-button>
          </template>
          是否重订?
        </n-popconfirm>
      </template>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="订单号" path="number">
            <n-input disabled :value="state.form.number ?? ''" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户单号" path="customerOrderNumber">
            <n-input v-model:value="state.form.customerOrderNumber" placeholder="请输入客户单号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="公司订单编号" path="orderRef">
            <n-input v-model:value="state.form.orderRef" placeholder="请输入公司订单编号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户PO号" path="customerPONumber">
            <n-input v-model:value="state.form.customerPONumber" placeholder="请输入客户PO号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户流水号" path="customerSerialNumber">
            <n-input v-model:value="state.form.customerSerialNumber" placeholder="请输入客户流水号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="门店" path="storeId">
            <q-select
              :disabled="state.form.id ? true : false"
              :options="storeProps.options.value"
              v-model:value="state.form.storeId"
              value-field="id"
              label-field="code"
              @scroll="storeProps.scroll"
              @search="storeProps.search"
              @update:value="storeProps.updateValue"
              :render-label="(option: BasicData.StoreDto) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="运输方式" path="transportWay">
            <q-select v-model:value="state.form.transportWay" :options="state.transportWayDict" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="预出货时间" path="deliveryOn">
            <q-single-date-picker v-model:date="state.form.deliveryOn" placeholder="请输入预出货时间" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态">
            <n-input :value="$t(`BulkOrderStatusEnum.${state.form.status}`)" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建人">
            <n-input disabled :value="state.form.creator ?? ''" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建时间">
            <n-input disabled :value="state.form.creationTime?.toString() ?? ''" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item :show-label="false">
            <q-table :data="state.form.bulkOrderItems" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueKeys" :flex-height="false">
              <template #buttons>
                <q-button type="primary" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-apps-add-in-24-regular" @click="showAddItemForm">添加产品</q-button>
                <q-button type="warning" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-draw-shape-24-regular" @click="showEditItemForm">修改产品</q-button>
                <q-button type="danger" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-delete-28-regular" @click="handleRemoveItem">删除产品</q-button>
              </template>
            </q-table>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <detail-form ref="detailFormRef" @save="handleSaveItem"></detail-form>
    <sku-info-view ref="skuInfoViewRef"></sku-info-view>
    <image-view ref="imageViewRef"></image-view>
  </q-view>
</template>

<style scoped lang="scss"></style>
