<script lang="tsx" setup>
import SemiProductRequisitionApi from '@/api/semi-product-requisition';
import SalesForecastApi from '@/api/sales-forecast';
import SupplierApi from '@/api/supplier';
import { ActionEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useEnumStore } from '@/store/modules';
import { $t } from '@/locales';
import { Columns } from '@/components/table/types';
import { FormInst, FormRules, NButton, NDatePicker, NInput, NInputNumber, NSelect } from 'naive-ui';
import { useRoute } from 'vue-router';
import dayjs from 'dayjs';

defineOptions({ name: 'SemiProductRequisitionDetail' });

const route = useRoute();
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const formRef = ref<FormInst | null>(null);

const toDate = (value?: string | null) => (value ? dayjs(value).format('YYYY-MM-DD') : null);

const createItem = (): SemiProductRequisition.SaveItemDto => ({
  semiFinishCode: '',
  diameter: 0,
  base: 0,
  supplierId: null,
  forecast: 0,
  requisitionNumber: '',
  price: 0,
});

const initForm = (): SemiProductRequisition.SaveDto => ({
  id: route.query.id ? Number(route.query.id) : null,
  number: null,
  salesForecastId: null,
  applicant: '',
  applicationRegion: '',
  storageRegion: '',
  requestDeliveryDate: null,
  applicationReason: null,
  remark: null,
  items: [],
});

const state = reactive({
  form: initForm(),
  action: (route.query.action as ActionEnum) ?? ActionEnum.ADD,
  status: null as string | null,
  forecasts: [] as Array<SalesForecast.Dto>,
  suppliers: [] as Array<BasicData.SupplierDto>,
});

const readonly = computed(() => state.action === ActionEnum.DETAIL);
const currentForecast = computed(() => state.forecasts.find(x => x.id === state.form.salesForecastId));

const itemColumns = computed<Columns<SemiProductRequisition.SaveItemDto>>(() => [
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  {
    key: 'semiFinishCode',
    title: 'Semi-finish Code',
    width: 160,
    render: row =>
      readonly.value ? row.semiFinishCode : h(NInput, { value: row.semiFinishCode, size: 'small', 'onUpdate:value': v => (row.semiFinishCode = v) }),
  },
  {
    key: 'diameter',
    title: 'Diameter',
    width: 110,
    render: row =>
      readonly.value
        ? row.diameter
        : h(NInputNumber, { value: row.diameter, size: 'small', showButton: false, 'onUpdate:value': v => (row.diameter = v ?? 0) }),
  },
  {
    key: 'base',
    title: 'Base',
    width: 110,
    render: row =>
      readonly.value
        ? row.base
        : h(NInputNumber, { value: row.base, size: 'small', showButton: false, 'onUpdate:value': v => (row.base = v ?? 0) }),
  },
  {
    key: 'supplierId',
    title: 'Supplier',
    width: 200,
    render: row =>
      readonly.value
        ? state.suppliers.find(x => x.id === row.supplierId)?.code
        : h(NSelect, {
            value: row.supplierId,
            size: 'small',
            clearable: true,
            filterable: true,
            options: state.suppliers,
            labelField: 'code',
            valueField: 'id',
            'onUpdate:value': v => (row.supplierId = v),
          }),
  },
  {
    key: 'forecast',
    title: 'Forecast',
    width: 110,
    render: row =>
      readonly.value
        ? row.forecast
        : h(NInputNumber, { value: row.forecast, size: 'small', showButton: false, 'onUpdate:value': v => (row.forecast = v ?? 0) }),
  },
  {
    key: 'requisitionNumber',
    title: 'Requisition Number',
    width: 160,
    render: row =>
      readonly.value
        ? row.requisitionNumber
        : h(NInput, { value: row.requisitionNumber, size: 'small', 'onUpdate:value': v => (row.requisitionNumber = v) }),
  },
  {
    key: 'price',
    title: 'Price',
    width: 110,
    render: row =>
      readonly.value
        ? row.price
        : h(NInputNumber, { value: row.price, size: 'small', showButton: false, 'onUpdate:value': v => (row.price = v ?? 0) }),
  },
  {
    key: 'action',
    title: () => $t('common.action'),
    width: 80,
    align: 'center',
    render: (_, index) =>
      readonly.value
        ? null
        : h(NButton, { size: 'tiny', type: 'error', text: true, onClick: () => state.form.items.splice(index, 1) }, { default: () => '删除' }),
  },
]);

const rules = reactive<FormRules>({
  salesForecastId: [{ required: true, message: '请选择销售预测', trigger: 'change', type: 'number' }],
  applicant: [{ required: true, message: '请输入申请人', trigger: 'blur' }],
  applicationRegion: [{ required: true, message: '请输入申请区域', trigger: 'blur' }],
  storageRegion: [{ required: true, message: '请输入存储区域', trigger: 'blur' }],
  requestDeliveryDate: [{ required: true, message: '请选择要求交期', trigger: 'change', type: 'string' }],
});

const addItem = () => {
  state.form.items.push(createItem());
};

const load = async () => {
  const forecastRes = await SalesForecastApi.query({ pageSize: 1000, uniqueValues: [] });
  state.forecasts = forecastRes.data.items ?? [];
  const supplierRes = await SupplierApi.getBasicSuppliers();
  state.suppliers = supplierRes.data ?? [];

  if (!state.form.id) return;
  const res = await SemiProductRequisitionApi.detail(state.form.id);
  const data = res.data;
  if (!data) return;
  state.status = data.status ?? null;
  state.form = {
    id: data.id ?? state.form.id,
    number: data.number ?? null,
    salesForecastId: data.salesForecastId ?? null,
    applicant: data.applicant ?? '',
    applicationRegion: data.applicationRegion ?? '',
    storageRegion: data.storageRegion ?? '',
    requestDeliveryDate: toDate(data.requestDeliveryDate),
    applicationReason: data.applicationReason ?? null,
    remark: data.remark ?? null,
    items: (data.items ?? []).map(item => ({
      semiFinishCode: item.semiFinishCode ?? '',
      diameter: item.diameter ?? 0,
      base: item.base ?? 0,
      supplierId: item.supplierId ?? null,
      forecast: item.forecast ?? 0,
      requisitionNumber: item.requisitionNumber ?? '',
      price: item.price ?? 0,
    })),
  };
};

const save = async () => {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();
  } catch {
    return;
  }
  if (state.form.items.length === 0) {
    window.$message?.error('请至少添加一条半成品申请明细!');
    return;
  }
  if (state.form.id) {
    await SemiProductRequisitionApi.modify(state.form);
    window.$message?.success('保存成功!');
    await load();
    return;
  }
  const res = await SemiProductRequisitionApi.add(state.form);
  window.$message?.success('保存成功!');
  const id = Number(res.data);
  routerPush({
    name: 'purchase-requisition_semi-product-requisition-detail',
    query: { title: '半成品申请详情', id, action: ActionEnum.DETAIL },
  });
};

const submit = async () => {
  if (!state.form.id) return;
  await SemiProductRequisitionApi.submit([state.form.id]);
  window.$message?.success('提交成功!');
  await load();
};

onMounted(async () => {
  await load();
});
</script>

<template>
  <q-view>
    <template #buttons>
      <q-button v-if="!readonly" type="primary" icon="fluent-save-24-regular" @click="save">保存</q-button>
      <q-button v-if="state.status === 'Pending' && state.action !== ActionEnum.ADD" type="success" icon="fluent-checkmark-24-regular" @click="submit">提交</q-button>
    </template>
    <n-form ref="formRef" :model="state.form" :rules="rules" :disabled="readonly">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="申请单号">
            <n-input :value="state.form.number ?? '保存后自动生成'" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售预测" path="salesForecastId">
            <n-select
              v-model:value="state.form.salesForecastId"
              clearable
              filterable
              :options="state.forecasts"
              label-field="number"
              value-field="id"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户">
            <n-input :value="currentForecast?.customerName ?? ''" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申请人" path="applicant">
            <n-input v-model:value="state.form.applicant" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申请区域" path="applicationRegion">
            <n-input v-model:value="state.form.applicationRegion" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="存储区域" path="storageRegion">
            <n-input v-model:value="state.form.storageRegion" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="要求交期" path="requestDeliveryDate">
            <n-date-picker v-model:formatted-value="state.form.requestDeliveryDate" type="date" value-format="yyyy-MM-dd" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态">
            <n-input :value="enumStore.getLabel('SemiProductRequisitionStatusEnum', state.status) ?? '待提交'" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="申请原因">
            <n-input v-model:value="state.form.applicationReason" type="textarea" :rows="2" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="备注">
            <n-input v-model:value="state.form.remark" type="textarea" :rows="2" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-flex vertical :size="8">
            <n-space>
              <q-button v-if="!readonly" type="primary" icon="fluent-apps-add-in-24-regular" @click="addItem">添加明细</q-button>
            </n-space>
            <n-data-table :data="state.form.items" :columns="itemColumns" :bordered="false" size="small" />
          </n-flex>
        </n-gi>
      </n-grid>
    </n-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
