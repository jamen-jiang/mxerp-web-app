<script lang="tsx" setup>
import { CSSProperties } from 'vue';
import { ActionEnum, ExternalLeaveStockOrderStatusEnum, ProductTypeEnum, WorkStepEnum } from '@/enums';
import { useRoute } from 'vue-router';
import { license } from '@/constants/license';
import { FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore, useTabStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import StoreApi from '@/api/store';
import SalesSpuApi from '@/api/sales-spu';
import ExternalLeaveStockOrderApi from '@/api/external-leave-stock-order';
import BasicApi from '@/api/basic';
import SpuApi from '@/api/spu';
defineOptions({ name: 'ExternalLeaveStockOrderDetail' });
const route = useRoute();
const tabStore = useTabStore();
const dictionaryStore = useDictionaryStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { productType: route.query.productType as ProductTypeEnum, status: ExternalLeaveStockOrderStatusEnum.Pending } as PMC.ExternalLeaveStockOrderDto,
    currentIds: [] as Array<number>,
    id: route.query.id as unknown as number,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: state.form.productType ?? '', uniqueKeys: [], code: null },
  updateValue: (val?: number) => {
    let spu = spuProps.options.value.find(x => x.id == val);
    state.form.spuCode = spu?.code ?? null;
    state.form.spuName = spu?.name ?? null;
    state.form.spuDescription = spu?.description ?? null;
    state.form.supplierId = spu?.supplierId ?? null;
    state.form.supplierCode = spu?.supplierCode ?? null;
    state.form.supplierName = spu?.supplierName ?? null;
  },
  isLoad: false,
});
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

    state.form.salesSpuId = null;
    state.form.salesSpuCode = null;
    state.form.salesSpuName = null;
    state.form.spuId = null;
    state.form.spuCode = null;
    state.form.spuName = null;
    state.form.spuDescription = null;
    state.form.supplierId = null;
    state.form.supplierCode = null;
    state.form.supplierName = null;
    state.form.supplierNumber = null;
    salesSpuProps.updateForm({ customerGroupId: store?.customerGroupId });
  },
  isLoad: false,
});
const salesSpuProps = useSelect<BasicData.SalesSpuDto, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: state.form.productType ?? '', uniqueKeys: [], customerGroupId: null, code: null },
  updateValue: (val?: number | null) => {
    const salesSpu = salesSpuProps.options.value.find(item => item.id == val);
    state.form.salesSpuCode = salesSpu?.code ?? null;
    state.form.salesSpuName = salesSpu?.name ?? null;
    state.form.salesSpuDescription = salesSpu?.description ?? null;
    const salesSpuAssignItem = salesSpu?.salesSpuAssignItems?.sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)).at(0);
    state.form.spuId = salesSpuAssignItem?.spuId ?? null;
    spuProps.updateValue(state.form.spuId);
    spuProps.start();
  },
  isLoad: false,
});
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  customerOrderNumber: [
    { required: true, message: '请输入客户单号', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  customerCode: [{ required: true, message: '请选择客户', trigger: 'change' }],
  salesLens_Key: [{ type: 'string', required: true, message: '请选择销售产品', trigger: 'change' }],
  product_Code: [{ required: true, message: '请选择产品', trigger: 'change' }],
  orderOn: [{ type: 'date', required: true, message: '请输入订单时间', trigger: 'blur' }],
});
/** 加载基础数据,字典等 */
const init = async () => {};
/** 加载基础数据,字典等 */
// const init = async () => {};
const detail = async () => {
  state.currentIds = [];
  if (state.id) {
    await ExternalLeaveStockOrderApi.detail(state.id).then(res => {
      state.form = res.data;
    });
  }
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const save = async () => {
  if (state.form.id) {
    await modify();
  } else {
    await add();
  }
};
const add = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      const { data } = await ExternalLeaveStockOrderApi.add(state.form);
      window.$message?.success('保存成功!');
      await tabStore.removeActiveTab();
      routerPush({ name: 'pmc_external-leave-stock-order-detail', query: { title: '外部出库单详情' + (data.number ?? ''), id: data.id, action: ActionEnum.DETAIL } });
    }
  });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await ExternalLeaveStockOrderApi.modify(state.form);
      window.$message?.success('保存成功!');
      state.action = ActionEnum.DETAIL;
      await detail();
    }
  });
};
const railStyle = (checked: boolean, workStepName: string) => {
  const style: CSSProperties = {};
  if (checked) {
    let externalLeaveStockOrderTracking = state.form.externalLeaveStockOrderTrackings?.find(x => x.workStepName == workStepName);
    if (externalLeaveStockOrderTracking) {
      style.background = '#52c41a';
    }
  }
  return style;
};
onMounted(async () => {
  await detail();
  await init();
  if (state.form.storeId) {
    storeProps.updateForm({ uniqueKeys: [state.form.storeId] });
  }
  storeProps.start();
  if (state.form.salesSpuId) {
    salesSpuProps.updateForm({ productType: state.form.productType ?? '', uniqueKeys: [state.form.salesSpuId] });
  }
  salesSpuProps.start();
  if (state.form.spuId) {
    spuProps.updateForm({ productType: state.form.productType ?? '', uniqueKeys: [state.form.spuId] });
  }
  spuProps.start();
});
</script>

<template>
  <q-view isScroll :audit-logs="state.form.auditLogs">
    <template #buttons>
      <n-popconfirm @positive-click="save" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button
            type="primary"
            icon="fluent-save-28-regular"
            :licenses="[license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Modify, license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Add]"
          >
            保存
          </q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button
        type="warning"
        icon="fluent-draw-shape-24-regular"
        :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Modify"
        @click="edit"
        v-if="state.form.status == ExternalLeaveStockOrderStatusEnum.Pending && state.action == ActionEnum.DETAIL"
      >
        修改
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="外部出库单号" path="number">
            <n-input disabled :value="state.form.number" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户单号" path="customerOrderNumber">
            <n-input v-model:value="state.form.customerOrderNumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户PO号" path="customerPONumber">
            <n-input v-model:value="state.form.customerPONumber" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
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
          <n-form-item label="销售产品" path="salesSpuId">
            <q-select
              :options="salesSpuProps.options.value"
              v-model:value="state.form.salesSpuId"
              value-field="id"
              label-field="code"
              @scroll="salesSpuProps.scroll"
              @search="salesSpuProps.search"
              @update-value="salesSpuProps.updateValue"
              :render-label="(option: BasicData.SalesSpuDto) => `${option.code}(${option.customerGroupCode})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="产品" path="spuId">
            <q-select
              disabled
              :options="spuProps.options.value"
              v-model:value="state.form.spuId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SpuDto) => `${option.code}(${option.name})`"
              @scroll="spuProps.scroll"
              @search="spuProps.search"
              @update:value="spuProps.updateValue"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="供应商代码">
            <n-input disabled :value="state.form.supplierCode" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="来单时间" path="orderOn">
            <q-single-date-picker v-model:date="state.form.orderOn" placeholder="请输入来单时间" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="预出货时间" path="deliveryOn">
            <q-single-date-picker v-model:date="state.form.deliveryOn" placeholder="请输入预出货时间" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="来单数量" path="orderQty">
            <n-input-number v-model:value="state.form.orderQty" :precision="0" placeholder="请输入来单数量" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="出库数量" path="qty">
            <n-input-number v-model:value="state.form.qty" :precision="0" placeholder="请输入出库数量" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="送仓库" path="songCangKu">
            <q-switch v-model:value="state.form.songCangKu" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.送仓库)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="发料" path="faLiao">
            <q-switch v-model:value="state.form.faLiao" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.发料)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="扣账" path="kouZhang">
            <q-switch v-model:value="state.form.kouZhang" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.扣账)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="送包装" path="songBaoZhuang">
            <q-switch v-model:value="state.form.songBaoZhuang" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.送包装)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="ETC" path="etc">
            <q-switch v-model:value="state.form.etc" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.ETC)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="打唛" path="daMai">
            <q-switch v-model:value="state.form.daMai" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.打唛)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="黄油" path="huangYou">
            <q-switch v-model:value="state.form.huangYou" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.黄油)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="打印条码" path="daYinTiaoMa">
            <q-switch v-model:value="state.form.daYinTiaoMa" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.打印条码)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="换镜袋" path="huanJingDai">
            <q-switch v-model:value="state.form.huanJingDai" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.换镜袋)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="贴背贴" path="tieBeiTie">
            <q-switch v-model:value="state.form.tieBeiTie" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.贴背贴)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="打包" path="daBao">
            <q-switch v-model:value="state.form.daBao" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.打包)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="出货检查" path="chuHuoJianCha">
            <q-switch v-model:value="state.form.chuHuoJianCha" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.出货检查)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="装箱明细" path="zhuangXiangMingXi">
            <q-switch v-model:value="state.form.zhuangXiangMingXi" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.装箱明细)"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="封箱" path="fengXiang">
            <q-switch v-model:value="state.form.fengXiang" :rail-style="({ checked }) => railStyle(checked, WorkStepEnum.封箱)"></q-switch>
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="状态" path="status">
            <n-input :value="dictionaryStore.getLabel('ExternalLeaveStockOrderStatusEnum', state.form.status)" disabled placeholder="" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
