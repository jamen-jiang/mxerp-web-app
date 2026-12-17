<script lang="tsx" setup>
import { useRoute } from 'vue-router';
import { FormInst, FormRules, NInput, NInputNumber } from 'naive-ui';
import dayjs from 'dayjs';
import SalesForecastApi from '@/api/sales-forecast';
import SemiProductRequisitionApi from '@/api/semi-product-requisition';
import SupplierApi from '@/api/supplier';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { Columns } from '@/components/table/types';
import { ActionEnum } from '@/enums';
import SkuForm from './components/sku-form.vue';

defineOptions({ name: 'SemiProductRequisitionDetail' });

type SkuDto = Distribution.SemiProductRequisitionItemSkuDto;
type ItemDto = Distribution.SemiProductRequisitionItemDto;

const route = useRoute();
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const formRef = ref<FormInst | null>(null);
const skuFormRef = ref<InstanceType<typeof SkuForm> | null>(null);

const toDate = (value?: string | null) => (value ? dayjs(value).format('YYYY-MM-DD') : null);

// 临时行 Key(新建行尚无 Id, 用负数避免与后端 Id 冲突)
let tempId = -1;
const nextTempId = () => tempId--;

const createSku = (): SkuDto => ({
  id: nextTempId(),
  spuCode: '',
  diameter: null,
  base: null,
  add: null,
  eyeType: null,
  supplierId: null,
  forecast: null,
  requisitionQty: 0,
  price: null
});

const createItem = (): ItemDto => ({
  id: nextTempId(),
  salesCode: '',
  forecast: null,
  skus: []
});

const initForm = (): Distribution.SemiProductRequisitionDto => ({
  id: route.query.id ? Number(route.query.id) : null,
  number: null,
  salesForecastId: null,
  applicant: '',
  applicationRegion: '',
  applicationTime: null,
  storageRegion: '',
  deliveryTime: null,
  applicationReason: null,
  remark: null,
  items: []
});

const state = reactive({
  form: initForm(),
  action: (route.query.action as ActionEnum) ?? ActionEnum.ADD,
  status: null as string | null,
  forecasts: [] as Array<Distribution.SalesForecastDto>,
  suppliers: [] as Array<BasicData.SupplierDto>
});

// 规格行编辑上下文
const skuEdit = {
  itemIndex: -1,
  skuIndex: -1
};

const readonly = computed(() => state.action === ActionEnum.DETAIL);
const currentForecast = computed(() => state.forecasts.find(x => x.id === state.form.salesForecastId));

const getSkuSignature = (sku: SkuDto) =>
  [sku.spuCode ?? '', sku.diameter ?? '', sku.base ?? '', sku.add ?? '', sku.eyeType ?? ''].join('|');

const sumSkuForecast = (row: ItemDto) => (row.skus ?? []).reduce((sum, sku) => sum + (sku.forecast ?? 0), 0);

const skuColumns = (itemIndex: number): Columns<SkuDto> => [
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  { key: 'spuCode', title: '毛料代码', width: 150, align: 'center', render: row => row.spuCode },
  { key: 'diameter', title: '直径', width: 90, align: 'center', render: row => row.diameter },
  { key: 'base', title: '面弯', width: 90, align: 'center', render: row => row.base },
  { key: 'add', title: 'Add', width: 90, align: 'center', render: row => row.add },
  { key: 'eyeType', title: 'EyeType', width: 100, align: 'center', render: row => row.eyeType },
  {
    key: 'supplierId',
    title: '供应商',
    width: 160,
    align: 'center',
    render: row => state.suppliers.find(x => x.id === row.supplierId)?.code ?? row.supplierCode ?? ''
  },
  { key: 'forecast', title: '预测数量', width: 110, align: 'center', render: row => row.forecast ?? 0 },
  { key: 'requisitionQty', title: '备货数量', width: 110, align: 'center', render: row => (row.forecast ?? 0) * 3 },
  { key: 'price', title: '单价', width: 110, align: 'center', render: row => row.price ?? 0 },
  {
    key: 'action',
    title: () => $t('common.action'),
    width: 130,
    align: 'center',
    vif: () => !readonly.value,
    render: (row, index) => (
      <div>
        <QButton size="tiny" type="primary" text onClick={() => openSkuDialog(itemIndex, index)}>
          修改
        </QButton>
        <QButton size="tiny" type="error" text onClick={() => removeSku(itemIndex, index)}>
          删除
        </QButton>
      </div>
    )
  }
];

const itemColumns = computed<Columns<ItemDto>>(() => [
  {
    type: 'expand',
    width: 40,
    fixed: 'left',
    renderExpand: (row, index) => (
      <div>
        {!readonly.value ? (
          <div style={{ padding: '4px 0' }}>
            <QButton
              size="small"
              type="primary"
              icon="fluent-apps-add-in-24-regular"
              onClick={() => openSkuDialog(index)}
            >
              添加规格
            </QButton>
          </div>
        ) : null}
        <QTable
          flexHeight={false}
          data={row.skus ?? []}
          rowKey={(sku: SkuDto) => sku.id ?? 0}
          columns={skuColumns(index)}
        />
      </div>
    )
  },
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  {
    key: 'salesCode',
    title: '销售代码',
    width: 180,
    align: 'center',
    render: row =>
      readonly.value
        ? row.salesCode
        : h(NInput, {
            value: row.salesCode ?? '',
            size: 'small',
            clearable: true,
            placeholder: '请输入销售代码',
            'onUpdate:value': (v: string) => (row.salesCode = v)
          })
  },
  {
    key: 'forecast',
    title: '预测数量',
    width: 130,
    align: 'center',
    render: row =>
      readonly.value
        ? (row.forecast ?? 0)
        : h(NInputNumber, {
            value: row.forecast ?? null,
            size: 'small',
            showButton: false,
            placeholder: '请输入预测数量',
            'onUpdate:value': (v: number | null) => (row.forecast = v)
          })
  },
  { key: 'totalForecast', title: '规格预测合计', width: 130, align: 'center', render: row => sumSkuForecast(row) },
  {
    key: 'totalRequisitionQty',
    title: '备货数量',
    width: 120,
    align: 'center',
    render: row => sumSkuForecast(row) * 3
  },
  { key: 'skuCount', title: '规格数', width: 90, align: 'center', render: row => row.skus?.length ?? 0 },
  {
    key: 'action',
    title: () => $t('common.action'),
    width: 80,
    align: 'center',
    vif: () => !readonly.value,
    render: (_, index) => (
      <QButton size="tiny" type="error" text onClick={() => state.form.items?.splice(index, 1)}>
        删除
      </QButton>
    )
  }
]);

const rules = reactive<FormRules>({
  salesForecastId: [{ required: true, message: '请选择销售预测', trigger: 'change', type: 'number' }],
  applicant: [{ required: true, message: '请输入申请人', trigger: 'blur' }],
  applicationRegion: [{ required: true, message: '请输入申请区域', trigger: 'blur' }],
  applicationTime: [{ required: true, message: '请选择申请时间', trigger: 'change', type: 'string' }],
  storageRegion: [{ required: true, message: '请输入存货地区', trigger: 'blur' }],
  deliveryTime: [{ required: true, message: '请选择交货时间', trigger: 'change', type: 'string' }]
});

const addItem = () => {
  if (!state.form.items) state.form.items = [];
  state.form.items.push(createItem());
};

const openSkuDialog = (itemIndex: number, skuIndex = -1) => {
  const item = state.form.items?.[itemIndex];
  if (!item) return;
  skuEdit.itemIndex = itemIndex;
  skuEdit.skuIndex = skuIndex;
  if (skuIndex >= 0) {
    skuFormRef.value?.openDialog(item.skus?.[skuIndex]);
  } else {
    skuFormRef.value?.openDialog();
  }
};

const removeSku = (itemIndex: number, skuIndex: number) => {
  state.form.items?.[itemIndex]?.skus?.splice(skuIndex, 1);
};

const handleSaveSku = (sku: SkuDto) => {
  const item = state.form.items?.[skuEdit.itemIndex];
  if (!item) return;
  if (!item.skus) item.skus = [];
  const signature = getSkuSignature(sku);
  const duplicate = item.skus.some((x, index) => index !== skuEdit.skuIndex && getSkuSignature(x) === signature);
  if (duplicate) {
    window.$message?.error(`毛料代码 ${sku.spuCode} 规格已存在!`);
    return;
  }
  if (skuEdit.skuIndex >= 0) {
    item.skus[skuEdit.skuIndex] = sku;
  } else {
    // 新建规格行分配临时 Key, 避免多行 rowKey 重复
    if (sku.id === undefined || sku.id === null) sku.id = nextTempId();
    item.skus.push(sku);
  }
  skuFormRef.value?.closeDialog();
};

const validateItems = () => {
  const items = state.form.items ?? [];
  if (items.length === 0) {
    window.$message?.error('请至少添加一条半成品备货申请明细!');
    return false;
  }
  const codes = new Set<string>();
  for (const item of items) {
    const salesCode = (item.salesCode ?? '').trim();
    if (!salesCode) {
      window.$message?.error('销售代码不能为空!');
      return false;
    }
    if (codes.has(salesCode)) {
      window.$message?.error(`销售代码 ${salesCode} 已存在!`);
      return false;
    }
    codes.add(salesCode);
    const skus = item.skus ?? [];
    if (skus.length === 0) {
      window.$message?.error(`销售代码 ${salesCode} 至少需要一条规格明细!`);
      return false;
    }
    for (const sku of skus) {
      if (!(sku.spuCode ?? '').trim()) {
        window.$message?.error('毛料代码不能为空!');
        return false;
      }
      if (!sku.eyeType) {
        window.$message?.error('请选择EyeType!');
        return false;
      }
      if (!sku.supplierId) {
        window.$message?.error('请选择供应商!');
        return false;
      }
      if (sku.forecast === null || sku.forecast === undefined) {
        window.$message?.error('请输入预测数量!');
        return false;
      }
    }
  }
  return true;
};

const buildPayload = (): Distribution.SemiProductRequisitionDto => ({
  ...state.form,
  items: (state.form.items ?? []).map(item => ({
    salesCode: (item.salesCode ?? '').trim(),
    forecast: item.forecast ?? 0,
    skus: (item.skus ?? []).map(sku => ({
      spuCode: (sku.spuCode ?? '').trim(),
      diameter: sku.diameter ?? 0,
      base: sku.base ?? 0,
      add: sku.add ?? 0,
      eyeType: sku.eyeType ?? null,
      supplierId: sku.supplierId ?? 0,
      forecast: sku.forecast ?? 0,
      price: sku.price ?? 0
    }))
  }))
});

const load = async () => {
  const forecastRes = await SalesForecastApi.query({ pageSize: 1000, uniqueKeys: [] });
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
    applicationTime: toDate(data.applicationTime),
    storageRegion: data.storageRegion ?? '',
    deliveryTime: toDate(data.deliveryTime),
    applicationReason: data.applicationReason ?? null,
    remark: data.remark ?? null,
    items: (data.items ?? []).map(item => ({
      id: item.id,
      salesCode: item.salesCode ?? '',
      forecast: item.forecast ?? null,
      skus: (item.skus ?? []).map(sku => ({
        id: sku.id,
        spuCode: sku.spuCode ?? '',
        diameter: sku.diameter ?? null,
        base: sku.base ?? null,
        add: sku.add ?? null,
        eyeType: sku.eyeType ?? null,
        supplierId: sku.supplierId ?? null,
        supplierCode: sku.supplierCode ?? null,
        supplierName: sku.supplierName ?? null,
        forecast: sku.forecast ?? null,
        requisitionQty: sku.requisitionQty ?? null,
        price: sku.price ?? null
      }))
    }))
  };
};

const save = async () => {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();
  } catch {
    return;
  }
  if (!validateItems()) return;
  const payload = buildPayload();
  if (state.form.id) {
    await SemiProductRequisitionApi.modify(payload);
    window.$message?.success('保存成功!');
    await load();
    return;
  }
  const res = await SemiProductRequisitionApi.add(payload);
  window.$message?.success('保存成功!');
  const id = Number(res.data);
  routerPush({
    name: 'distribution_semi-product-requisition-detail',
    query: { title: '半成品备货申请详情', id, action: ActionEnum.DETAIL }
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
  <q-view isScroll>
    <template #buttons>
      <q-button v-if="!readonly" type="primary" icon="fluent-save-24-regular" @click="save">保存</q-button>
      <q-button
        v-if="state.status === 'Pending' && state.action !== ActionEnum.ADD"
        type="success"
        icon="fluent-checkmark-24-regular"
        @click="submit"
      >
        提交
      </q-button>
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
          <n-form-item label="申请时间" path="applicationTime">
            <n-date-picker
              v-model:formatted-value="state.form.applicationTime"
              type="date"
              value-format="yyyy-MM-dd"
              clearable
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="存货地区" path="storageRegion">
            <n-input v-model:value="state.form.storageRegion" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="交货时间" path="deliveryTime">
            <n-date-picker
              v-model:formatted-value="state.form.deliveryTime"
              type="date"
              value-format="yyyy-MM-dd"
              clearable
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态">
            <n-input
              :value="enumStore.getLabel('SemiProductRequisitionStatusEnum', state.status) ?? '待提交'"
              disabled
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="申请原因">
            <n-input v-model:value="state.form.applicationReason" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注">
            <n-input v-model:value="state.form.remark" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item :show-label="false">
            <q-table
              :data="state.form.items ?? []"
              :columns="itemColumns"
              :flex-height="false"
              :row-key="(row: ItemDto) => row.id ?? 0"
            >
              <template #buttons>
                <q-button v-if="!readonly" type="primary" icon="fluent-apps-add-in-24-regular" @click="addItem">
                  添加明细
                </q-button>
              </template>
            </q-table>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <sku-form ref="skuFormRef" :suppliers="state.suppliers" @save="handleSaveSku"></sku-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
