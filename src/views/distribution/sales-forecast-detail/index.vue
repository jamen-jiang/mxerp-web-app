<script lang="tsx" setup>
import { useRoute } from 'vue-router';
import { FormInst, FormRules, NButton, NInput, NInputNumber, NSelect } from 'naive-ui';
import SalesForecastApi from '@/api/sales-forecast';
import CustomerGroupApi from '@/api/customer-group';
import DepartmentApi from '@/api/department';
import { $t } from '@/locales';
import { useAuthStore, useEnumStore, useTabStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { Columns } from '@/components/table/types';
import { ActionEnum } from '@/enums';
import { toTree } from '@/utils/array';

defineOptions({ name: 'SalesForecastDetail' });

const route = useRoute();
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const authStore = useAuthStore();
const tabStore = useTabStore();
const formRef = ref<FormInst | null>(null);

const createItem = (): Distribution.SalesForecastItemDto => ({
  salesCode: '',
  salesName: '',
  brandCode: '',
  type: '',
  month1Qty: undefined,
  month2Qty: undefined,
  month3Qty: undefined,
  month4Qty: undefined,
  month5Qty: undefined,
  month6Qty: undefined
});

const initForm = (): Distribution.SalesForecastDto => ({
  id: route.query.id ? Number(route.query.id) : null,
  number: null,
  launchTime: null,
  departmentId: null,
  customerId: null,
  projectName: null,
  salesRegion: null,
  items: []
});

const state = reactive({
  form: initForm(),
  action: (route.query.action as ActionEnum) ?? ActionEnum.ADD,
  status: null as string | null,
  customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  departments: [] as Array<System.DepartmentDto>
});

const readonly = computed(() => state.action === ActionEnum.DETAIL);
const renderCustomerGroupLabel = (option: BasicData.CustomerGroupDto) => `${option.code ?? ''}(${option.name ?? ''})`;
const itemTotal = (row: Distribution.SalesForecastItemDto) =>
  (row.month1Qty ?? 0) +
  (row.month2Qty ?? 0) +
  (row.month3Qty ?? 0) +
  (row.month4Qty ?? 0) +
  (row.month5Qty ?? 0) +
  (row.month6Qty ?? 0);

const itemColumns = computed<Columns<Distribution.SalesForecastItemDto>>(() => [
  { key: 'index', title: () => $t('common.index'), width: 55, align: 'center', render: (_, index) => index + 1 },
  {
    key: 'salesCode',
    title: '销售代码',
    width: 150,
    render: row =>
      readonly.value
        ? row.salesCode
        : h(NInput, { value: row.salesCode, size: 'small', 'onUpdate:value': v => (row.salesCode = v) })
  },
  {
    key: 'salesName',
    title: '品种名称',
    width: 200,
    render: row =>
      readonly.value
        ? row.salesName
        : h(NInput, { value: row.salesName, size: 'small', 'onUpdate:value': v => (row.salesName = v) })
  },
  {
    key: 'brandCode',
    title: '品牌',
    width: 130,
    render: row =>
      readonly.value
        ? row.brandCode
        : h(NInput, { value: row.brandCode, size: 'small', 'onUpdate:value': v => (row.brandCode = v) })
  },
  {
    key: 'type',
    title: '类型',
    width: 130,
    render: row =>
      readonly.value ? row.type : h(NInput, { value: row.type, size: 'small', 'onUpdate:value': v => (row.type = v) })
  },
  ...([1, 2, 3, 4, 5, 6] as const).map(month => ({
    key: `month${month}Qty`,
    title: `第${month}个月`,
    width: 100,
    render: (row: Distribution.SalesForecastItemDto) =>
      readonly.value
        ? row[`month${month}Qty` as keyof Distribution.SalesForecastItemDto]
        : h(NInputNumber, {
            value: row[`month${month}Qty` as keyof Distribution.SalesForecastItemDto] as number,
            min: 0,
            showButton: false,
            size: 'small',
            'onUpdate:value': v => {
              (row as any)[`month${month}Qty`] = v ?? undefined;
            }
          })
  })),
  { key: 'totalQty', title: '总计', width: 100, align: 'center', render: row => itemTotal(row) },
  {
    key: 'action',
    title: () => $t('common.action'),
    width: 80,
    align: 'center',
    render: (_, index) =>
      readonly.value
        ? null
        : h(
            NButton,
            { size: 'tiny', type: 'error', text: true, onClick: () => state.form.items?.splice(index, 1) },
            { default: () => '删除' }
          )
  }
]);

const rules = reactive<FormRules>({
  departmentId: [{ type: 'number', required: true, message: '请选择部门', trigger: 'change' }],
  launchTime: [{ required: true, message: '请选择销售时间', trigger: 'change', type: 'date' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change', type: 'number' }],
  salesRegion: [{ required: true, message: '请输入销售地区', trigger: 'blur' }]
});

const addItem = () => {
  if (!state.form.items) state.form.items = [];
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
    launchTime: data.launchTime ?? null,
    departmentId: data.departmentId ?? null,
    customerId: data.customerId ?? null,
    projectName: data.projectName ?? null,
    salesRegion: data.salesRegion ?? null,
    items: (data.items ?? []).map(item => ({
      salesCode: item.salesCode ?? '',
      salesName: item.salesName ?? '',
      brandCode: item.brandCode ?? '',
      type: item.type ?? '',
      month1Qty: item.month1Qty ?? undefined,
      month2Qty: item.month2Qty ?? undefined,
      month3Qty: item.month3Qty ?? undefined,
      month4Qty: item.month4Qty ?? undefined,
      month5Qty: item.month5Qty ?? undefined,
      month6Qty: item.month6Qty ?? undefined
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
  if (!state.form.items || state.form.items.length === 0) {
    window.$message?.error('请至少添加一条销售预估明细!');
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
  await tabStore.removeActiveTab();
  routerPush({
    name: 'distribution_sales-forecast-detail',
    query: { title: '销售预估详情', id, action: ActionEnum.DETAIL }
  });
};

const edit = () => {
  state.action = ActionEnum.EDIT;
};

const submit = async () => {
  if (!state.form.id) return;
  await SalesForecastApi.submit([state.form.id]);
  window.$message?.success('提交成功!');
  await load();
};

onMounted(async () => {
  const res = await CustomerGroupApi.getBasicCustomerGroups();
  state.customerGroups = res.data ?? [];
  const departmentRes = await DepartmentApi.getBasicDepartments();
  state.departments = (departmentRes.data ?? []).filter(x => (authStore.userInfo.departmentIds?.indexOf(x.id ?? 0) ?? -1) != -1);
  await load();
});
</script>

<template>
  <q-view isScroll>
    <template #buttons>
      <q-button v-show="!readonly" type="primary" icon="fluent-save-24-regular" @click="save">保存</q-button>
      <q-button
        v-show="state.status === 'Pending' && state.action === ActionEnum.DETAIL"
        type="warning"
        icon="fluent-draw-shape-24-regular"
        @click="edit"
      >
        修改
      </q-button>
      <n-popconfirm @positive-click="submit">
        <template #trigger>
          <q-button
            v-show="state.status === 'Pending' && state.action === ActionEnum.DETAIL"
            type="error"
            icon="fluent-mail-inbox-checkmark-24-regular"
          >
            提交
          </q-button>
        </template>
        {{ $t('common.confirmCommit') }}
      </n-popconfirm>
    </template>
    <n-form ref="formRef" :model="state.form" :rules="rules" :disabled="readonly">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="预估单号">
            <n-input :value="state.form.number ?? '保存后自动生成'" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售时间" path="launchTime">
            <q-single-date-picker v-model:date="state.form.launchTime" placeholder="请输入销售时间" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="部门" path="departmentId">
            <n-tree-select
              clearable
              v-model:value="state.form.departmentId"
              :options="toTree(state.departments)"
              default-expand-all
              label-field="name"
              key-field="id"
              placeholder="请选择部门"
              show-line
            ></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户" path="customerId">
            <n-select
              v-model:value="state.form.customerId"
              clearable
              filterable
              :options="state.customerGroups"
              label-field="name"
              value-field="id"
              :render-label="renderCustomerGroupLabel"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="项目名称">
            <n-input v-model:value="state.form.projectName" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售地区" path="salesRegion">
            <n-input v-model:value="state.form.salesRegion" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态">
            <n-input :value="enumStore.getLabel('SalesForecastStatusEnum', state.status) ?? '待提交'" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item :show-label="false">
            <q-table :data="state.form.items ?? []" :columns="itemColumns" :flex-height="false">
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
  </q-view>
</template>

<style scoped lang="scss"></style>
