<script lang="tsx" setup>
import { NButton } from 'naive-ui';
import { license } from '@/constants/license';
import { formatDateTime } from '@/utils/date';
import SemiProductRequisitionApi from '@/api/semi-product-requisition';
import StoreApi from '@/api/store';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { Columns } from '@/components/table/types';
import { ActionEnum } from '@/enums';

defineOptions({ name: 'SemiProductRequisition' });

let isFirstActivated = true;

const enumStore = useEnumStore();
const { routerPush } = useRouterPush();

const state = reactive({
  stores: [] as Array<BasicData.StoreDto>,
  statusDict: enumStore.getItems('SemiProductRequisitionStatusEnum') ?? []
});

const statusLabel = (value: string) => String(enumStore.getLabel('SemiProductRequisitionStatusEnum', value) ?? value);

const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<
  Distribution.SemiProductRequisitionDto,
  Distribution.SemiProductRequisitionRequest
>({
  api: SemiProductRequisitionApi.query,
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
        h(NButton, { text: true, type: 'primary', onClick: () => openDetail(row) }, { default: () => row.number ?? '' })
    },
    {
      key: 'salesForecastNumber',
      title: '销售预测单号',
      width: 180,
      align: 'center',
      render: row => row.salesForecastNumber
    },
    { key: 'customerCode', title: '客户代码', width: 120, align: 'center', render: row => row.customerCode },
    {
      key: 'customerName',
      title: '客户名称',
      width: 200,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.customerName
    },
    { key: 'applicant', title: '申请人', width: 120, align: 'center', render: row => row.applicant },
    { key: 'applicationRegion', title: '申请区域', width: 120, align: 'center', render: row => row.applicationRegion },
    {
      key: 'applicationTime',
      title: '申请时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.applicationTime)
    },
    { key: 'storageRegion', title: '存货地区', width: 120, align: 'center', render: row => row.storageRegion },
    {
      key: 'deliveryTime',
      title: '交货时间',
      width: 120,
      align: 'center',
      render: row => formatDateTime(row.deliveryTime)
    },
    { key: 'totalForecast', title: '预测总数', width: 100, align: 'center', render: row => row.totalForecast ?? 0 },
    {
      key: 'totalRequisitionQty',
      title: '备货总数',
      width: 100,
      align: 'center',
      render: row => row.totalRequisitionQty ?? 0
    },
    { key: 'itemCount', title: '明细数', width: 90, align: 'center', render: row => row.itemCount ?? 0 },
    {
      key: 'status',
      title: '状态',
      width: 110,
      align: 'center',
      render: row => enumStore.getLabel('SemiProductRequisitionStatusEnum', row.status)
    },
    {
      key: 'creationTime',
      title: () => $t('Common.CreationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime)
    }
  ] as Columns<Distribution.SemiProductRequisitionDto>,
  searchColumns: () => [
    { type: 'Text', field: 'number', label: '申请单号' },
    { type: 'Text', field: 'salesForecastNumber', label: '销售预测单号' },
    {
      type: 'Select',
      field: 'customerId',
      label: '客户',
      componentProps: () => ({
        clearable: true,
        options: state.stores,
        labelField: 'code',
        valueField: 'id',
        renderLabel: (option: BasicData.StoreDto) => `${option.code ?? ''}(${option.name ?? ''})`
      })
    },
    { type: 'Text', field: 'applicant', label: '申请人' },
    { type: 'Text', field: 'applicationRegion', label: '申请区域' },
    { type: 'Text', field: 'storageRegion', label: '存货地区' },
    { type: 'DatePicker', field: ['applicationTimeStart', 'applicationTimeEnd'], label: '申请时间' },
    { type: 'DatePicker', field: ['deliveryTimeStart', 'deliveryTimeEnd'], label: '交货时间' },
    { type: 'DatePicker', field: ['creationTimeStart', 'creationTimeEnd'], label: '创建时间' }
  ],
  form: {
    uniqueKeys: [],
    number: null,
    salesForecastNumber: null,
    customerId: null,
    applicant: null,
    applicationRegion: null,
    storageRegion: null,
    status: '',
    applicationTimeStart: null,
    applicationTimeEnd: null,
    deliveryTimeStart: null,
    deliveryTimeEnd: null,
    creationTimeStart: null,
    creationTimeEnd: null
  }
});

function openDetail(row: Distribution.SemiProductRequisitionDto) {
  if (!row.id) return;
  routerPush({
    name: 'distribution_semi-product-requisition-detail',
    query: { title: `半成品备货申请详情${row.number ?? ''}`, id: row.id, action: ActionEnum.DETAIL }
  });
}

const action = (id: number | null | undefined, callback: (ids: Array<number>) => void) => {
  let ids: Array<number> = [];
  if (id) {
    ids = [id];
  } else {
    ids = (form.value.uniqueKeys ?? []) as Array<number>;
    if (ids.length === 0) {
      window.$message?.error('请选择半成品备货申请!');
      return;
    }
  }
  callback(ids);
};

const add = () => {
  routerPush({
    name: 'distribution_semi-product-requisition-detail',
    query: { title: '添加半成品备货申请', action: ActionEnum.ADD }
  });
};

const edit = () => {
  action(undefined, ids => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个半成品备货申请!');
      return;
    }
    const row = data.value?.find(x => x.id === ids[0]);
    if (!row) return;
    routerPush({
      name: 'distribution_semi-product-requisition-detail',
      query: { title: `修改半成品备货申请${row.number ?? ''}`, id: row.id, action: ActionEnum.EDIT }
    });
  });
};

const submit = () => {
  action(undefined, ids => {
    SemiProductRequisitionApi.submit(ids).then(() => {
      window.$message?.success('提交成功!');
      refresh();
    });
  });
};

const cancel = () => {
  action(undefined, ids => {
    SemiProductRequisitionApi.cancel(ids).then(() => {
      window.$message?.success('取消成功!');
      refresh();
    });
  });
};

const remove = () => {
  action(undefined, ids => {
    SemiProductRequisitionApi.remove(ids).then(() => {
      window.$message?.success('删除成功!');
      refresh();
    });
  });
};

onMounted(async () => {
  const res = await StoreApi.getBasicStores({ code: null, uniqueKeys: [] });
  state.stores = res.data ?? [];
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
      <q-tabs v-model:value="form.status" type="card" hasDefault @update:value="refresh">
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
          :licenses="license.SemiProductRequisition.System_SemiProductRequisition_Add"
          @click="add"
        >
          {{ $t('common.add') }}
        </q-button>
        <q-button
          v-if="form.status === 'Pending'"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.SemiProductRequisition.System_SemiProductRequisition_Modify"
          @click="edit"
        >
          {{ $t('common.modify') }}
        </q-button>
        <q-button
          v-if="form.status === 'Pending'"
          type="success"
          icon="fluent-checkmark-24-regular"
          :licenses="license.SemiProductRequisition.System_SemiProductRequisition_Submit"
          @click="submit"
        >
          提交
        </q-button>
        <n-popconfirm v-if="form.status === 'Pending'" @positive-click="cancel">
          <template #trigger>
            <q-button
              type="error"
              icon="fluent-dismiss-24-regular"
              :licenses="license.SemiProductRequisition.System_SemiProductRequisition_Cancel"
            >
              取消
            </q-button>
          </template>
          确定取消选中的半成品备货申请?
        </n-popconfirm>
        <n-popconfirm v-if="form.status === 'Pending'" @positive-click="remove">
          <template #trigger>
            <q-button
              type="error"
              icon="fluent-delete-28-regular"
              :licenses="license.SemiProductRequisition.System_SemiProductRequisition_Remove"
            >
              删除
            </q-button>
          </template>
          确定删除选中的半成品备货申请?
        </n-popconfirm>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
