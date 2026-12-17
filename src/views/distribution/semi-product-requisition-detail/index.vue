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

// 临时行 Key(新建行尚无 Id, 用负数避免与后端 Id 冲突)
let tempId = -1;
const nextTempId = () => tempId--;

const createItem = (): ItemDto => ({
  id: nextTempId(),
  salesCode: '',
  qty: null,
  forecastQty: null,
  skus: []
});

const initForm = (): Distribution.SemiProductRequisitionDto => ({
  id: route.query.id ? Number(route.query.id) : null,
  number: null,
  salesForecastId: null,
  applicant: null,
  applicationDepartmentId: null,
  applicationTime: null,
  storageRegion: null,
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
  suppliers: [] as Array<BasicData.SupplierDto>,
  storageRegionDict: enumStore.getItems('StorageRegionEnum') ?? []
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


const skuColumns = (itemIndex: number): Columns<SkuDto> => [
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  { key: 'spuCode', title: '毛料代码', width: 150, align: 'center', render: row => row.spuCode },
  { key: 'spuDescription', title: '产品描述', width: 200, align: 'center', render: row => row.spuDescription },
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
  { key: 'qty', title: '申请数量', width: 110, align: 'center', render: row => row.qty ?? 0 },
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
  { key: 'qty', title: '申请数量', width: 130, align: 'center', render: row => (row.skus ?? []).reduce((sum, sku) => sum + (sku.qty ?? 0), 0) },
  {
    key: 'forecastQty',
    title: '预估数量',
    width: 130,
    align: 'center',
    render: row =>
      readonly.value
        ? (row.forecastQty ?? 0)
        : h(NInputNumber, {
            value: row.forecastQty ?? null,
            size: 'small',
            showButton: false,
            placeholder: '请输入预估数量',
            'onUpdate:value': (v: number | null) => (row.forecastQty = v)
          })
  },
  {
    key: 'totalRequisitionQty',
    title: '备货数量',
    width: 120,
    align: 'center',
    render: row => (row.forecastQty ?? 0) * 3
  },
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
  salesForecastId: [{ required: true, message: '请选择销售预估', trigger: 'change', type: 'number' }],
  storageRegion: [{ required: true, message: '请选择存货地区', trigger: 'change' }],
  deliveryTime: [{ required: true, message: '请选择交货时间', trigger: 'change', type: 'date' }]
});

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

const addItem = () => {
  if (!state.form.items) state.form.items = [];
  state.form.items.push(createItem());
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
      if (sku.qty === null || sku.qty === undefined) {
        window.$message?.error('请输入申请数量!');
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
    forecastQty: item.forecastQty ?? 0,
    skus: (item.skus ?? []).map(sku => ({
      spuCode: (sku.spuCode ?? '').trim(),
      spuDescription: (sku.spuDescription ?? '').trim(),
      diameter: sku.diameter ?? 0,
      base: sku.base ?? 0,
      add: sku.add ?? 0,
      eyeType: sku.eyeType ?? null,
      supplierId: sku.supplierId ?? 0,
      qty: sku.qty ?? 0,
      price: sku.price ?? 0
    }))
  }))
});

// 把销售预估明细按销售代码(trim 后)聚合, 汇总总数量作为预估数量, 规格行留空由用户补充
const buildItemsFromForecast = (forecast: Distribution.SalesForecastDto): ItemDto[] => {
  const totals = new Map<string, number>();
  for (const item of forecast.items ?? []) {
    const code = (item.salesCode ?? '').trim();
    if (!code) continue;
    totals.set(code, (totals.get(code) ?? 0) + (item.totalQty ?? 0));
  }
  return Array.from(totals, ([salesCode, forecastQty]) => ({
    id: nextTempId(),
    salesCode,
    qty: null,
    forecastQty,
    skus: []
  }));
};

// 合并销售预估详情到下拉数据, 保证表头客户/申请人/部门/申请时间等信息取自最新详情
const mergeForecastDetail = (detail: Distribution.SalesForecastDto) => {
  if (detail.id === undefined || detail.id === null) return;
  const index = state.forecasts.findIndex(x => x.id === detail.id);
  if (index >= 0) {
    state.forecasts[index] = { ...state.forecasts[index], ...detail };
  } else {
    state.forecasts.push(detail);
  }
};

// 取销售预估最新详情并校验状态, 不通过时返回 null
const fetchForecastDetail = async (id: number) => {
  const res = await SalesForecastApi.detail(id);
  const detail = res.data;
  if (!detail) {
    window.$message?.error('销售预估不存在!');
    return null;
  }
  if (detail.status !== 'Submitted') {
    window.$message?.error('只有已提交的销售预估才能生成半成品铺货!');
    return null;
  }
  mergeForecastDetail(detail);
  return detail;
};

const fillItemsFromForecast = (detail: Distribution.SalesForecastDto) => {
  state.form.salesForecastId = detail.id ?? null;
  state.form.items = buildItemsFromForecast(detail);
};

// 新增页手动切换销售预估: 重新取详情并带出明细, 已有明细时先确认避免覆盖手填数据
const handleForecastChange = async (value: number | null) => {
  if (state.action !== ActionEnum.ADD) {
    state.form.salesForecastId = value;
    return;
  }
  if (!value) {
    state.form.salesForecastId = null;
    return;
  }
  const detail = await fetchForecastDetail(value);
  if (!detail) return;
  const items = state.form.items ?? [];
  if (items.length === 0) {
    fillItemsFromForecast(detail);
    return;
  }
  window.$dialog?.info({
    title: '提示',
    content: '切换销售预估将重新带出该预估的明细, 并覆盖当前已填写的明细, 是否继续?',
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: () => {
      fillItemsFromForecast(detail);
    }
  });
};

const load = async () => {
  const forecastRes = await SalesForecastApi.query({ pageSize: 1000, uniqueKeys: [] });
  state.forecasts = forecastRes.data.items ?? [];
  const supplierRes = await SupplierApi.getBasicSuppliers();
  state.suppliers = supplierRes.data ?? [];

  if (state.form.id) {
    const res = await SemiProductRequisitionApi.detail(state.form.id);
    const data = res.data;
    if (!data) return;
    state.status = data.status ?? null;
    state.form = {
      id: data.id ?? state.form.id,
      number: data.number ?? null,
      salesForecastId: data.salesForecastId ?? null,
      applicant: data.applicant ?? null,
      applicationDepartmentId: data.applicationDepartmentId ?? null,
      applicationTime: data.applicationTime ?? null,
      storageRegion: data.storageRegion ?? null,
      deliveryTime: data.deliveryTime ?? null,
      applicationReason: data.applicationReason ?? null,
      remark: data.remark ?? null,
      items: (data.items ?? []).map(item => ({
        id: item.id,
        salesCode: item.salesCode ?? '',
        qty: item.qty ?? null,
        forecastQty: item.forecastQty ?? null,
        skus: (item.skus ?? []).map(sku => ({
          id: sku.id,
          spuCode: sku.spuCode ?? '',
          spuDescription: sku.spuDescription ?? '',
          diameter: sku.diameter ?? null,
          base: sku.base ?? null,
          add: sku.add ?? null,
          eyeType: sku.eyeType ?? null,
          supplierId: sku.supplierId ?? null,
          supplierCode: sku.supplierCode ?? null,
          supplierName: sku.supplierName ?? null,
          qty: sku.qty ?? null,
          price: sku.price ?? null
        }))
      }))
    };
    return;
  }

  const routeForecastId = Number(route.query.salesForecastId);
  if (state.action === ActionEnum.ADD && Number.isFinite(routeForecastId) && routeForecastId > 0) {
    const detail = await fetchForecastDetail(routeForecastId);
    if (detail) fillItemsFromForecast(detail);
  }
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
          <n-form-item label="销售预估" path="salesForecastId">
            <n-select
              :value="state.form.salesForecastId"
              clearable
              filterable
              :options="state.forecasts"
              label-field="number"
              value-field="id"
              @update:value="handleForecastChange"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户">
            <n-input :value="currentForecast?.customerName ?? ''" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申请人">
            <n-input :value="currentForecast?.creator ?? ''" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申请部门">
            <n-input :value="currentForecast?.departmentName ?? ''" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申请时间">
            <n-input :value="currentForecast?.creationTime ? dayjs(currentForecast.creationTime).format('YYYY-MM-DD') : ''" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="存货地区" path="storageRegion">
            <q-select
              v-model:value="state.form.storageRegion"
              :options="state.storageRegionDict"
              placeholder="请选择存货地区"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="交货时间" path="deliveryTime">
            <q-single-date-picker v-model:date="state.form.deliveryTime" placeholder="请输入交货时间" />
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
