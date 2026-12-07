<script lang="tsx" setup>
import SalesForecastApi from '@/api/sales-forecast';
import StoreApi from '@/api/store';
import { ActionEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useEnumStore } from '@/store/modules';
import { $t } from '@/locales';
import { Columns } from '@/components/table/types';
import { FormInst, FormRules, NButton, NDatePicker, NInput, NInputNumber, NSelect } from 'naive-ui';
import { useRoute } from 'vue-router';
import dayjs from 'dayjs';

defineOptions({ name: 'SalesForecastDetail' });

const route = useRoute();
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const formRef = ref<FormInst | null>(null);

const toDate = (value?: string | null) => (value ? dayjs(value).format('YYYY-MM-DD') : null);

const createItem = (): SalesForecast.SaveItemDto => ({
  salesCode: '',
  salesName: '',
  brandCode: '',
  type: '',
  month1Qty: 0,
  month2Qty: 0,
  month3Qty: 0,
  month4Qty: 0,
  month5Qty: 0,
  month6Qty: 0,
});

const initForm = (): SalesForecast.SaveDto => ({
  id: route.query.id ? Number(route.query.id) : null,
  number: null,
  launchDate: null,
  customerId: null,
  projectName: null,
  salesRegion: null,
  salesperson: null,
  items: [],
});

const state = reactive({
  form: initForm(),
  action: (route.query.action as ActionEnum) ?? ActionEnum.ADD,
  status: null as string | null,
  stores: [] as Array<BasicData.StoreDto>,
});

const readonly = computed(() => state.action === ActionEnum.DETAIL);
const renderStoreLabel = (option: BasicData.StoreDto) => `${option.code ?? ''}(${option.name ?? ''})`;
const itemTotal = (row: SalesForecast.SaveItemDto) =>
  row.month1Qty + row.month2Qty + row.month3Qty + row.month4Qty + row.month5Qty + row.month6Qty;

const itemColumns = computed<Columns<SalesForecast.SaveItemDto>>(() => [
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  {
    key: 'salesCode',
    title: 'Sales Code',
    width: 150,
    render: row => (readonly.value ? row.salesCode : h(NInput, { value: row.salesCode, size: 'small', 'onUpdate:value': v => (row.salesCode = v) })),
  },
  {
    key: 'salesName',
    title: 'Sales Name',
    width: 200,
    render: row => (readonly.value ? row.salesName : h(NInput, { value: row.salesName, size: 'small', 'onUpdate:value': v => (row.salesName = v) })),
  },
  {
    key: 'brandCode',
    title: 'Brand Code',
    width: 130,
    render: row => (readonly.value ? row.brandCode : h(NInput, { value: row.brandCode, size: 'small', 'onUpdate:value': v => (row.brandCode = v) })),
  },
  {
    key: 'type',
    title: 'Type',
    width: 130,
    render: row => (readonly.value ? row.type : h(NInput, { value: row.type, size: 'small', 'onUpdate:value': v => (row.type = v) })),
  },
  ...([1, 2, 3, 4, 5, 6] as const).map(month => ({
    key: `month${month}Qty`,
    title: `M${month}`,
    width: 100,
    render: (row: SalesForecast.SaveItemDto) =>
      readonly.value
        ? row[`month${month}Qty` as keyof SalesForecast.SaveItemDto]
        : h(NInputNumber, {
            value: row[`month${month}Qty` as keyof SalesForecast.SaveItemDto] as number,
            min: 0,
            showButton: false,
            size: 'small',
            'onUpdate:value': v => {
              (row as any)[`month${month}Qty`] = v ?? 0;
            },
          }),
  })),
  { key: 'totalQty', title: 'Total Qty', width: 100, align: 'center', render: row => itemTotal(row) },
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
  launchDate: [{ required: true, message: '请选择上市日期', trigger: 'change', type: 'string' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change', type: 'number' }],
  salesRegion: [{ required: true, message: '请输入销售区域', trigger: 'blur' }],
  salesperson: [{ required: true, message: '请输入销售员', trigger: 'blur' }],
});

const addItem = () => {
  state.form.items.push(createItem());
};

const load = async () => {
  if (!state.form.id) return;
  const res = await SalesForecastApi.detail(state.form.id);
  const data = res.data;
  if (!data) return;
  state.status = data.status ?? null;
  state.form = {
    id: data.id ?? state.form.id,
    number: data.number ?? null,
    launchDate: toDate(data.launchDate),
    customerId: data.customerId ?? null,
    projectName: data.projectName ?? null,
    salesRegion: data.salesRegion ?? null,
    salesperson: data.salesperson ?? null,
    items: (data.items ?? []).map(item => ({
      salesCode: item.salesCode ?? '',
      salesName: item.salesName ?? '',
      brandCode: item.brandCode ?? '',
      type: item.type ?? '',
      month1Qty: item.month1Qty ?? 0,
      month2Qty: item.month2Qty ?? 0,
      month3Qty: item.month3Qty ?? 0,
      month4Qty: item.month4Qty ?? 0,
      month5Qty: item.month5Qty ?? 0,
      month6Qty: item.month6Qty ?? 0,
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
    window.$message?.error('请至少添加一条销售预测明细!');
    return;
  }
  if (state.form.id) {
    await SalesForecastApi.modify(state.form);
    window.$message?.success('保存成功!');
    await load();
    return;
  }
  const res = await SalesForecastApi.add(state.form);
  window.$message?.success('保存成功!');
  const id = Number(res.data);
  routerPush({
    name: 'sales_sales-forecast-detail',
    query: { title: '销售预测详情', id, action: ActionEnum.DETAIL },
  });
};

const submit = async () => {
  if (!state.form.id) return;
  await SalesForecastApi.submit([state.form.id]);
  window.$message?.success('提交成功!');
  await load();
};

onMounted(async () => {
  const res = await StoreApi.getBasicStores({ code: null, uniqueValues: [] });
  state.stores = res.data ?? [];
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
          <n-form-item label="预测单号">
            <n-input :value="state.form.number ?? '保存后自动生成'" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="上市日期" path="launchDate">
            <n-date-picker v-model:formatted-value="state.form.launchDate" type="date" value-format="yyyy-MM-dd" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户" path="customerId">
            <n-select
              v-model:value="state.form.customerId"
              clearable
              filterable
              :options="state.stores"
              label-field="name"
              value-field="id"
              :render-label="renderStoreLabel"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="项目名称">
            <n-input v-model:value="state.form.projectName" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售区域" path="salesRegion">
            <n-input v-model:value="state.form.salesRegion" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售员" path="salesperson">
            <n-input v-model:value="state.form.salesperson" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态">
            <n-input :value="enumStore.getLabel('SalesForecastStatusEnum', state.status) ?? '待提交'" disabled />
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
