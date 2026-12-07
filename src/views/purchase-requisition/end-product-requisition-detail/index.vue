<script lang="tsx" setup>
import EndProductRequisitionApi from '@/api/end-product-requisition';
import StoreApi from '@/api/store';
import { ActionEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useEnumStore } from '@/store/modules';
import { $t } from '@/locales';
import { Columns } from '@/components/table/types';
import { FormInst, FormRules, NButton, NDatePicker, NInput, NInputNumber, NSelect } from 'naive-ui';
import { useRoute } from 'vue-router';
import dayjs from 'dayjs';

defineOptions({ name: 'EndProductRequisitionDetail' });

const route = useRoute();
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const formRef = ref<FormInst | null>(null);

const toDate = (value?: string | null) => (value ? dayjs(value).format('YYYY-MM-DD') : null);

const createItem = (): EndProductRequisition.SaveItemDto => ({
  lensCode: '',
  description: '',
  month1Qty: 0,
  month2Qty: 0,
  month3Qty: 0,
  month4Qty: 0,
  month5Qty: 0,
  month6Qty: 0,
  price: 0,
  minSph: 0,
  maxSph: 0,
  minCyl: 0,
  maxCyl: 0,
});

const initForm = (): EndProductRequisition.SaveDto => ({
  id: route.query.id ? Number(route.query.id) : null,
  number: null,
  applicationDepartment: null,
  customerId: null,
  applicant: '',
  storageRegion: null,
  applicationReason: null,
  package: null,
  engraving: null,
  requestDeliveryDate: null,
  launchDate: null,
  remark: null,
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
const itemTotal = (row: EndProductRequisition.SaveItemDto) =>
  row.month1Qty + row.month2Qty + row.month3Qty + row.month4Qty + row.month5Qty + row.month6Qty;

const numberCell = (row: EndProductRequisition.SaveItemDto, key: keyof EndProductRequisition.SaveItemDto) =>
  readonly.value
    ? (row[key] as number)
    : h(NInputNumber, {
        value: row[key] as number,
        size: 'small',
        showButton: false,
        'onUpdate:value': v => ((row as any)[key] = v ?? 0),
      });

const itemColumns = computed<Columns<EndProductRequisition.SaveItemDto>>(() => [
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  {
    key: 'lensCode',
    title: 'Lens Code',
    width: 140,
    render: row => (readonly.value ? row.lensCode : h(NInput, { value: row.lensCode, size: 'small', 'onUpdate:value': v => (row.lensCode = v) })),
  },
  {
    key: 'description',
    title: 'Description',
    width: 220,
    render: row =>
      readonly.value ? row.description : h(NInput, { value: row.description, size: 'small', 'onUpdate:value': v => (row.description = v) }),
  },
  ...([1, 2, 3, 4, 5, 6] as const).map(month => ({
    key: `month${month}Qty`,
    title: `M${month}`,
    width: 100,
    render: (row: EndProductRequisition.SaveItemDto) => numberCell(row, `month${month}Qty`),
  })),
  { key: 'totalQty', title: 'Total Qty', width: 100, align: 'center', render: row => itemTotal(row) },
  { key: 'price', title: 'Price', width: 110, render: row => numberCell(row, 'price') },
  { key: 'minSph', title: 'Min Sph', width: 100, render: row => numberCell(row, 'minSph') },
  { key: 'maxSph', title: 'Max Sph', width: 100, render: row => numberCell(row, 'maxSph') },
  { key: 'minCyl', title: 'Min Cyl', width: 100, render: row => numberCell(row, 'minCyl') },
  { key: 'maxCyl', title: 'Max Cyl', width: 100, render: row => numberCell(row, 'maxCyl') },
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
  applicationDepartment: [{ required: true, message: '请输入申请部门', trigger: 'blur' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change', type: 'number' }],
  applicant: [{ required: true, message: '请输入申请人', trigger: 'blur' }],
  storageRegion: [{ required: true, message: '请输入存储区域', trigger: 'blur' }],
  applicationReason: [{ required: true, message: '请输入申请原因', trigger: 'blur' }],
  requestDeliveryDate: [{ required: true, message: '请选择要求交期', trigger: 'change', type: 'string' }],
  launchDate: [{ required: true, message: '请选择上市日期', trigger: 'change', type: 'string' }],
});

const addItem = () => {
  state.form.items.push(createItem());
};

const load = async () => {
  const storeRes = await StoreApi.getBasicStores({ code: null, uniqueValues: [] });
  state.stores = storeRes.data ?? [];

  if (!state.form.id) return;
  const res = await EndProductRequisitionApi.detail(state.form.id);
  const data = res.data;
  if (!data) return;
  state.status = data.status ?? null;
  state.form = {
    id: data.id ?? state.form.id,
    number: data.number ?? null,
    applicationDepartment: data.applicationDepartment ?? null,
    customerId: data.customerId ?? null,
    applicant: data.applicant ?? '',
    storageRegion: data.storageRegion ?? null,
    applicationReason: data.applicationReason ?? null,
    package: data.package ?? null,
    engraving: data.engraving ?? null,
    requestDeliveryDate: toDate(data.requestDeliveryDate),
    launchDate: toDate(data.launchDate),
    remark: data.remark ?? null,
    items: (data.items ?? []).map(item => ({
      lensCode: item.lensCode ?? '',
      description: item.description ?? '',
      month1Qty: item.month1Qty ?? 0,
      month2Qty: item.month2Qty ?? 0,
      month3Qty: item.month3Qty ?? 0,
      month4Qty: item.month4Qty ?? 0,
      month5Qty: item.month5Qty ?? 0,
      month6Qty: item.month6Qty ?? 0,
      price: item.price ?? 0,
      minSph: item.minSph ?? 0,
      maxSph: item.maxSph ?? 0,
      minCyl: item.minCyl ?? 0,
      maxCyl: item.maxCyl ?? 0,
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
    window.$message?.error('请至少添加一条成品申请明细!');
    return;
  }
  if (state.form.id) {
    await EndProductRequisitionApi.modify(state.form);
    window.$message?.success('保存成功!');
    await load();
    return;
  }
  const res = await EndProductRequisitionApi.add(state.form);
  window.$message?.success('保存成功!');
  const id = Number(res.data);
  routerPush({
    name: 'purchase-requisition_end-product-requisition-detail',
    query: { title: '成品申请详情', id, action: ActionEnum.DETAIL },
  });
};

const submit = async () => {
  if (!state.form.id) return;
  await EndProductRequisitionApi.submit([state.form.id]);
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
          <n-form-item label="申请部门" path="applicationDepartment">
            <n-input v-model:value="state.form.applicationDepartment" clearable />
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
          <n-form-item label="申请人" path="applicant">
            <n-input v-model:value="state.form.applicant" clearable />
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
          <n-form-item label="上市日期" path="launchDate">
            <n-date-picker v-model:formatted-value="state.form.launchDate" type="date" value-format="yyyy-MM-dd" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态">
            <n-input :value="enumStore.getLabel('EndProductRequisitionStatusEnum', state.status) ?? '待提交'" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="Package">
            <n-input v-model:value="state.form.package" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="Engraving">
            <n-input v-model:value="state.form.engraving" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="申请原因" path="applicationReason">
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
