<script lang="tsx" setup>
import EndProductRequisitionApi from '@/api/end-product-requisition';
import StoreApi from '@/api/store';
import DepartmentApi from '@/api/department';
import { license } from '@/constants/license';
import { ActionEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useAuthStore, useEnumStore } from '@/store/modules';
import { $t } from '@/locales';
import { Columns } from '@/components/table/types';
import { NButton } from 'naive-ui';
import { formatDateTime } from '@/utils/date';
import { toTree } from '@/utils/array';

defineOptions({ name: 'EndProductRequisition' });

let isFirstActivated = true;

const enumStore = useEnumStore();
const authStore = useAuthStore();
const { routerPush } = useRouterPush();

const state = reactive({
  stores: [] as Array<BasicData.StoreDto>,
  departments: [] as Array<System.DepartmentDto>,
  statusDict: enumStore.getItems('EndProductRequisitionStatusEnum') ?? [],
});

const statusLabel = (value: string) => String(enumStore.getLabel('EndProductRequisitionStatusEnum', value) ?? value);

const handleStatusChange = (value: string | number) => {
  form.value.status = String(value);
  refresh();
};

const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Distribution.EndProductRequisitionDto, Distribution.EndProductRequisitionRequest>({
  api: EndProductRequisitionApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    { type: 'selection', width: 40, fixed: 'left' },
    { key: 'index', title: () => $t('common.index'), width: 60, align: 'center', render: (_, index) => index + 1 },
    {
      key: 'number',
      title: '申请单号',
      width: 180,
      fixed: 'left',
      render: row =>
        h(
          NButton,
          { text: true, type: 'primary', onClick: () => openDetail(row) },
          { default: () => row.number ?? '' }
        ),
    },
    { key: 'customerCode', title: '客户代码', width: 120, align: 'center', render: row => row.customerCode },
    { key: 'customerName', title: '客户名称', width: 200, align: 'center', ellipsis: { tooltip: true }, render: row => row.customerName },
    { key: 'departmentName', title: '申请部门', width: 140, align: 'center', render: row => row.departmentName },
    { key: 'storageRegion', title: '存货地区', width: 120, align: 'center', render: row => row.storageRegion },
    { key: 'deliveryTime', title: '交货时间', width: 120, align: 'center', render: row => formatDateTime(row.deliveryTime) },
    { key: 'launchTime', title: '销售时间', width: 120, align: 'center', render: row => formatDateTime(row.launchTime) },
    { key: 'totalQty', title: '总数量', width: 100, align: 'center', render: row => row.totalQty ?? 0 },
    {
      key: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      render: row => enumStore.getLabel('EndProductRequisitionStatusEnum', row.status),
    },
    { key: 'creationTime', title: () => $t('Common.CreationTime'), width: 160, align: 'center', render: row => formatDateTime(row.creationTime) },
  ] as Columns<Distribution.EndProductRequisitionDto>,
  searchColumns: () => [
    { type: 'Text', field: 'number', label: '申请单号' },
    {
      type: 'Select',
      field: 'customerId',
      label: '客户',
      componentProps: () => ({
        clearable: true,
        options: state.stores,
        labelField: 'code',
        valueField: 'id',
        renderLabel: (option: BasicData.StoreDto) => `${option.code ?? ''}(${option.name ?? ''})`,
      }),
    },
    {
      type: 'TreeSelect',
      field: 'departmentId',
      label: '申请部门',
      componentProps: () => ({
        clearable: true,
        options: toTree(state.departments),
        labelField: 'name',
        keyField: 'id',
      }),
    },
    { type: 'Text', field: 'storageRegion', label: '存货地区' },
    { type: 'DatePicker', field: ['deliveryTimeStart', 'deliveryTimeEnd'], label: '交货时间' },
    { type: 'DatePicker', field: ['creationTimeStart', 'creationTimeEnd'], label: '创建时间' },
  ],
  form: {
    uniqueKeys: [],
    number: null,
    customerId: null,
    departmentId: null,
    storageRegion: null,
    status: '',
    deliveryTimeStart: null,
    deliveryTimeEnd: null,
    creationTimeStart: null,
    creationTimeEnd: null,
  },
});

function openDetail(row: Distribution.EndProductRequisitionDto) {
  if (!row.id) return;
  routerPush({
    name: 'distribution_end-product-requisition-detail',
    query: { title: `成品备货申请详情${row.number ?? ''}`, id: row.id, action: ActionEnum.DETAIL },
  });
}

const action = (id: number | null | undefined, callback: (ids: Array<number>) => void) => {
  let ids: Array<number> = [];
  if (id) {
    ids = [id];
  } else {
    ids = (form.value.uniqueKeys ?? []) as Array<number>;
    if (ids.length === 0) {
      window.$message?.error('请选择成品备货申请!');
      return;
    }
  }
  callback(ids);
};

const add = () => {
  routerPush({ name: 'distribution_end-product-requisition-detail', query: { title: '添加成品备货申请', action: ActionEnum.ADD } });
};

const edit = () => {
  action(undefined, ids => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个成品备货申请!');
      return;
    }
    const row = data.value?.find(x => x.id === ids[0]);
    if (!row) return;
    routerPush({
      name: 'distribution_end-product-requisition-detail',
      query: { title: `修改成品备货申请${row.number ?? ''}`, id: row.id, action: ActionEnum.EDIT },
    });
  });
};

const submit = () => {
  action(undefined, ids => {
    EndProductRequisitionApi.submit(ids).then(() => {
      window.$message?.success('提交成功!');
      refresh();
    });
  });
};

const cancel = () => {
  action(undefined, ids => {
    EndProductRequisitionApi.cancel(ids).then(() => {
      window.$message?.success('取消成功!');
      refresh();
    });
  });
};

const remove = () => {
  action(undefined, ids => {
    EndProductRequisitionApi.remove(ids).then(() => {
      window.$message?.success('删除成功!');
      refresh();
    });
  });
};

onMounted(async () => {
  const res = await StoreApi.getBasicStores({ code: null, uniqueKeys: [] });
  state.stores = res.data ?? [];
  const departmentRes = await DepartmentApi.getBasicDepartments();
  state.departments = (departmentRes.data ?? []).filter(x => (authStore.userInfo.departmentIds?.indexOf(x.id ?? 0) ?? -1) != -1);
});

onActivated(() => {
  if (isFirstActivated) {
    isFirstActivated = false;
    return;
  }
  refresh();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs :value="form.status ?? undefined" type="card" hasDefault @update:value="handleStatusChange">
        <n-tab v-for="item in state.statusDict" :key="item.value" :tab="statusLabel(item.value)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table
      :row-key="rowKey"
      :data="data"
      :columns="tableColumns"
      :pagination="pagination"
      v-model:checked-row-keys="form.uniqueKeys"
      :search-form-props="searchFormProps"
    >
      <template #buttons>
        <q-button
          type="primary"
          icon="fluent-apps-add-in-24-regular"
          :licenses="license.EndProductRequisition.System_EndProductRequisition_Add"
          @click="add"
        >
          {{ $t('common.add') }}
        </q-button>
        <q-button
          v-if="form.status === 'Pending'"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.EndProductRequisition.System_EndProductRequisition_Modify"
          @click="edit"
        >
          {{ $t('common.modify') }}
        </q-button>
        <q-button
          v-if="form.status === 'Pending'"
          type="success"
          icon="fluent-checkmark-24-regular"
          :licenses="license.EndProductRequisition.System_EndProductRequisition_Submit"
          @click="submit"
        >
          提交
        </q-button>
        <n-popconfirm v-if="form.status === 'Pending'" @positive-click="cancel">
          <template #trigger>
            <q-button type="error" icon="fluent-dismiss-24-regular" :licenses="license.EndProductRequisition.System_EndProductRequisition_Cancel">取消</q-button>
          </template>
          确定取消选中的成品备货申请?
        </n-popconfirm>
        <n-popconfirm v-if="form.status === 'Pending'" @positive-click="remove">
          <template #trigger>
            <q-button type="error" icon="fluent-delete-28-regular" :licenses="license.EndProductRequisition.System_EndProductRequisition_Remove">删除</q-button>
          </template>
          确定删除选中的成品备货申请?
        </n-popconfirm>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
