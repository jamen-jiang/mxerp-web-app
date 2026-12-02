<!-- <script lang="tsx" setup>
import CustomerApi from '@/api/customer';
import CustomerAddressApi from '@/api/customer-address';
import LeaveWarehouseOrderApi from '@/api/leave-warehouse-order';
import { LeaveWarehouseOrderTypeEnum, ProductTypeEnum } from '@/enums';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'LeaveWarehouseOrderForm' });
const enumStore = useEnumStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {
      type: LeaveWarehouseOrderTypeEnum.Normal,
      leaveWarehouseOrderItems: [],
    } as Sales.LeaveWarehouseOrderResponse,
    leaveWarehouseOrderTypeDict: enumStore.getItems('LeaveWarehouseOrderTypeEnum'),
    leaveStockOrders: (history.state.leaveStockOrders ? JSON.parse(history.state.leaveStockOrders as string) : []) as unknown as Array<Warehouse.LeaveStockOrderResponse>,
    customerAddresses: [] as Array<BasicData.CustomerAddressResponse>,
    mode: import.meta.env.MODE,
  };
  return data;
};
const state = reactive(initData());
const customerProps = useSelect<BasicData.CustomerResponse, BasicData.GetBasicCustomersRequest>({
  api: CustomerApi.getBasicCustomers,
  searchValue: 'code',
  form: { uniqueValues: [], code: null },
  updateValue: async (val?: string) => {
    const customer = customerProps.options.value.find(x => x.code == val);
    state.form.customerCode = customer?.code;
    state.form.customerName = customer?.name;
    state.form.customerPayMode = customer?.payMode;
    state.form.customerBillingAddress = customer?.billingAddress;

    state.form.parentCustomerCode = customer?.parentId ? customer?.parentCode : customer?.code;
    state.form.parentCustomerName = customer?.parentId ? customer?.parentName : customer?.name;
    state.form.parentCustomerPayMode = customer?.parentId ? customer?.parentPayMode : customer?.payMode;
    state.form.parentCustomerBillingAddress = customer?.parentId ? customer?.parentBillingAddress : customer?.billingAddress;

    state.form.customerAddressId = null;
    state.form.consignCompany = null;
    state.form.consignAreaCode = null;
    state.form.consignee = null;
    if (state.form.customerCode) {
      await getBasicCustomerAddresses(state.form.customerCode);
    }
  },
  isLoad: true,
});
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  customerCode: [{ required: true, message: '请选择客户', trigger: 'change' }],
  customerAddressId: [{ type: 'number', required: true, message: '请选择收货人', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum) => {
  Object.assign(state, reactive(initData()));
  state.modal.show = true;
  state.modal.title = '添加出仓单';
  state.form.productType = productType;
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await LeaveWarehouseOrderApi.add(state.form);
      window.$message?.success('添加成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
const customerAddressChange = async (val?: number) => {
  let customerAddress: BasicData.CustomerAddressResponse | undefined = undefined;
  if (val) {
    customerAddress = state.customerAddresses.find(x => x.id == val);
  }
  state.form.customerAddressId = customerAddress?.id;
  state.form.consignCompany = customerAddress?.consignCompany;
  state.form.consignAreaCode = customerAddress?.consignAreaCode;
  state.form.consignee = customerAddress?.consignee;
};
const getBasicCustomerAddresses = async (customerCode: string) => {
  await CustomerAddressApi.getBasicCustomerAddresses(customerCode).then(res => {
    state.customerAddresses = res.data;
    if (state.customerAddresses.length > 0) {
      state.form.customerAddressId = state.customerAddresses[0].id;
      state.form.consignCompany = state.customerAddresses[0].consignCompany;
      state.form.consignAreaCode = state.customerAddresses[0].consignAreaCode;
      state.form.consignee = state.customerAddresses[0].consignee;
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-gi :span="24" v-if="state.mode != 'drawback'">
          <n-form-item label="类型" path="type">
            <q-select v-model:value="state.form.type" :options="state.leaveWarehouseOrderTypeDict" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="客户" path="customerCode">
            <q-select
              :options="customerProps.options.value"
              v-model:value="state.form.customerCode"
              value-field="code"
              @scroll="customerProps.scroll"
              @search="customerProps.search"
              @update:value="customerProps.updateValue"
              :render-label="(option: BasicData.CustomerResponse) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="收货人" path="customerAddressId">
            <q-select
              :options="state.customerAddresses"
              v-model:value="state.form.customerAddressId"
              label-field="consignee"
              value-field="id"
              :render-label="(option: BasicData.CustomerAddressResponse) => `${option.consignee} | ${option.consignCompany} | ${option.consignAreaCode}`"
              @update-value="customerAddressChange"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="收货公司">
            <n-input disabled :value="state.form?.consignCompany" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="收货地区">
            <n-input disabled :value="state.form?.consignAreaCode" placeholder="" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style> -->
