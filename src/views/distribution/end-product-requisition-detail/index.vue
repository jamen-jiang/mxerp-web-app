<script lang="tsx" setup>
import EndProductRequisitionApi from '@/api/end-product-requisition';
import CustomerGroupApi from '@/api/customer-group';
import DepartmentApi from '@/api/department';
import { Columns } from '@/components/table/types';
import { ActionEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useAuthStore, useEnumStore, useTabStore } from '@/store/modules';
import { FormInst, FormRules, NButton, NInput, NInputNumber, NSelect } from 'naive-ui';
import { useRoute } from 'vue-router';
import { toTree } from '@/utils/array';

defineOptions({ name: 'EndProductRequisitionDetail' });

const route = useRoute();
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const authStore = useAuthStore();
const tabStore = useTabStore();
const formRef = ref<FormInst | null>(null);

const createItem = (): Distribution.EndProductRequisitionItemDto => ({
  spuCode: '',
  spuDescription: '',
  month1Qty: undefined,
  month2Qty: undefined,
  month3Qty: undefined,
  month4Qty: undefined,
  month5Qty: undefined,
  month6Qty: undefined,
  price: undefined,
  minSph: undefined,
  maxSph: undefined,
  minCyl: undefined,
  maxCyl: undefined,
});

const initForm = (): Distribution.EndProductRequisitionDto => ({
  id: route.query.id ? Number(route.query.id) : null,
  number: null,
  departmentId: null,
  customerId: null,
  storageRegion: null,
  applicationReason: null,
  package: null,
  engraving: null,
  deliveryTime: null,
  launchTime: null,
  remark: null,
  items: [],
});

const state = reactive({
  form: initForm(),
  action: (route.query.action as ActionEnum) ?? ActionEnum.ADD,
  status: null as string | null,
  customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  departments: [] as Array<System.DepartmentDto>,
  storageRegionDict: enumStore.getItems('EndProductRequisitionStorageRegionEnum') ?? [],
  packageDict: enumStore.getItems('EndProductRequisitionPackageEnum') ?? [],
  engravingDict: enumStore.getItems('EndProductRequisitionEngravingEnum') ?? []
});

const readonly = computed(() => state.action === ActionEnum.DETAIL);
const renderCustomerGroupLabel = (option: BasicData.CustomerGroupDto) => `${option.code ?? ''}(${option.name ?? ''})`;
const itemTotal = (row: Distribution.EndProductRequisitionItemDto) =>
  (row.month1Qty ?? 0) + (row.month2Qty ?? 0) + (row.month3Qty ?? 0) + (row.month4Qty ?? 0) + (row.month5Qty ?? 0) + (row.month6Qty ?? 0);

const numberCell = (row: Distribution.EndProductRequisitionItemDto, key: keyof Distribution.EndProductRequisitionItemDto) =>
  readonly.value
    ? (row[key] as number)
    : h(NInputNumber, {
        value: row[key] as number,
        size: 'small',
        showButton: false,
        'onUpdate:value': v => ((row as any)[key] = v ?? undefined),
      });

const itemColumns = computed<Columns<Distribution.EndProductRequisitionItemDto>>(() => [
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  {
    key: 'spuCode',
    title: '镜片代码',
    width: 140,
    render: row => (readonly.value ? row.spuCode : h(NInput, { value: row.spuCode, size: 'small', 'onUpdate:value': v => (row.spuCode = v) })),
  },
  {
    key: 'spuDescription',
    title: '镜片描述',
    width: 220,
    render: row => (readonly.value ? row.spuDescription : h(NInput, { value: row.spuDescription, size: 'small', 'onUpdate:value': v => (row.spuDescription = v) })),
  },
  { key: 'minSph', title: '最小SPH', width: 100, render: row => numberCell(row, 'minSph') },
  { key: 'maxSph', title: '最大SPH', width: 100, render: row => numberCell(row, 'maxSph') },
  { key: 'minCyl', title: '最小CYL', width: 100, render: row => numberCell(row, 'minCyl') },
  { key: 'maxCyl', title: '最大CYL', width: 100, render: row => numberCell(row, 'maxCyl') },
  ...([1, 2, 3, 4, 5, 6] as const).map(month => ({
    key: `month${month}Qty`,
    title: `第${month}个月`,
    width: 100,
    render: (row: Distribution.EndProductRequisitionItemDto) => numberCell(row, `month${month}Qty`),
  })),
  { key: 'totalQty', title: '6个月合计', width: 100, align: 'center', render: row => itemTotal(row) },
  { key: 'price', title: '单价', width: 110, render: row => numberCell(row, 'price') },
  {
    key: 'action',
    title: () => $t('common.action'),
    width: 80,
    align: 'center',
    render: (_, index) => (readonly.value ? null : h(NButton, { size: 'tiny', type: 'error', text: true, onClick: () => state.form.items?.splice(index, 1) }, { default: () => '删除' })),
  },
]);

const rules = reactive<FormRules>({
  departmentId: [{ required: true, message: '请选择申请部门', trigger: 'change', type: 'number' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change', type: 'number' }],
  storageRegion: [{ required: true, message: '请选择存货地区', trigger: 'change' }],
  package: [{ required: true, message: '请选择包装要求', trigger: 'change' }],
  engraving: [{ required: true, message: '请选择打嘪要求', trigger: 'change' }],
  applicationReason: [{ required: true, message: '请输入申请原因', trigger: 'blur' }],
  deliveryTime: [{ required: true, message: '请选择交货时间', trigger: 'change', type: 'date' }],
  launchTime: [{ required: true, message: '请选择销售时间', trigger: 'change', type: 'date' }],
});

const addItem = () => {
  if (!state.form.items) state.form.items = [];
  state.form.items.push(createItem());
};

const load = async () => {
  const customerGroupRes = await CustomerGroupApi.getBasicCustomerGroups();
  state.customerGroups = customerGroupRes.data ?? [];

  const departmentRes = await DepartmentApi.getBasicDepartments();
  state.departments = (departmentRes.data ?? []).filter(x => (authStore.userInfo.departmentIds?.indexOf(x.id ?? 0) ?? -1) != -1);

  if (!state.form.id) return;
  const res = await EndProductRequisitionApi.detail(state.form.id);
  const data = res.data;
  if (!data) return;
  state.status = data.status ?? null;
  state.form = {
    id: data.id ?? state.form.id,
    number: data.number ?? null,
    departmentId: data.departmentId ?? null,
    customerId: data.customerId ?? null,
    storageRegion: data.storageRegion ?? null,
    applicationReason: data.applicationReason ?? null,
    package: data.package ?? null,
    engraving: data.engraving ?? null,
    deliveryTime: data.deliveryTime ?? null,
    launchTime: data.launchTime ?? null,
    remark: data.remark ?? null,
    items: (data.items ?? []).map(item => ({
      spuCode: item.spuCode ?? '',
      spuDescription: item.spuDescription ?? '',
      month1Qty: item.month1Qty ?? undefined,
      month2Qty: item.month2Qty ?? undefined,
      month3Qty: item.month3Qty ?? undefined,
      month4Qty: item.month4Qty ?? undefined,
      month5Qty: item.month5Qty ?? undefined,
      month6Qty: item.month6Qty ?? undefined,
      price: item.price ?? undefined,
      minSph: item.minSph ?? undefined,
      maxSph: item.maxSph ?? undefined,
      minCyl: item.minCyl ?? undefined,
      maxCyl: item.maxCyl ?? undefined,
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
  if (!state.form.items || state.form.items.length === 0) {
    window.$message?.error('请至少添加一条成品备货申请明细!');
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
  await tabStore.removeActiveTab();
  routerPush({
    name: 'distribution_end-product-requisition-detail',
    query: { title: '成品备货申请详情', id, action: ActionEnum.DETAIL },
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
  <q-view isScroll>
    <template #buttons>
      <q-button v-if="!readonly" type="primary" icon="fluent-save-24-regular" @click="save">保存</q-button>
      <q-button v-if="state.status === 'Pending' && state.action !== ActionEnum.ADD" type="success" icon="fluent-checkmark-24-regular" @click="submit">提交</q-button>
    </template>
    <n-form ref="formRef" :model="state.form" :rules="rules" :disabled="readonly">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="申请单号">
            <n-input :value="state.form.number ?? ''" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="申请部门" path="departmentId">
            <n-tree-select
              clearable
              v-model:value="state.form.departmentId"
              :options="toTree(state.departments)"
              default-expand-all
              label-field="name"
              key-field="id"
              placeholder="请选择申请部门"
              show-line
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户" path="customerId">
            <n-select v-model:value="state.form.customerId" clearable filterable :options="state.customerGroups" label-field="name" value-field="id" :render-label="renderCustomerGroupLabel" />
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
          <n-form-item label="销售时间" path="launchTime">
            <q-single-date-picker v-model:date="state.form.launchTime" placeholder="请输入销售时间" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="Package" path="package">
            <q-select v-model:value="state.form.package" :options="state.packageDict" placeholder="请选择包装要求" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="Engraving" path="engraving">
            <q-select v-model:value="state.form.engraving" :options="state.engravingDict" placeholder="请选择打嘪要求" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态">
            <n-input :value="enumStore.getLabel('EndProductRequisitionStatusEnum', state.status) ?? '待提交'" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="申请原因" path="applicationReason">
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
            <q-table :data="state.form.items ?? []" :columns="itemColumns" :flex-height="false">
              <template #buttons>
                <q-button v-if="!readonly" type="primary" icon="fluent-apps-add-in-24-regular" @click="addItem">添加明细</q-button>
              </template>
            </q-table>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
