<script lang="tsx" setup>
import { NButton } from 'naive-ui';
import { license } from '@/constants/license';
import { formatDateTime } from '@/utils/date';
import SalesForecastApi from '@/api/sales-forecast';
import SemiProductRequisitionApi from '@/api/semi-product-requisition';
import StoreApi from '@/api/store';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { Columns } from '@/components/table/types';
import { ActionEnum } from '@/enums';

defineOptions({ name: 'SalesForecast' });

let isFirstActivated = true;

const enumStore = useEnumStore();
const { routerPush } = useRouterPush();

const state = reactive({
  stores: [] as Array<BasicData.StoreDto>,
  statusDict: enumStore.getItems('SalesForecastStatusEnum') ?? []
});

const statusLabel = (value: string) => String(enumStore.getLabel('SalesForecastStatusEnum', value) ?? value);

const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<
  Distribution.SalesForecastDto,
  Distribution.SalesForecastRequest
>({
  api: SalesForecastApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    { type: 'selection', width: 40, fixed: 'left' },
    { key: 'index', title: () => $t('common.index'), width: 60, align: 'center', render: (_, index) => index + 1 },
    {
      key: 'number',
      title: '预估单号',
      width: 180,
      fixed: 'left',
      render: row =>
        h(NButton, { text: true, type: 'primary', onClick: () => openDetail(row) }, { default: () => row.number ?? '' })
    },
    {
      key: 'launchTime',
      title: '销售时间',
      width: 120,
      align: 'center',
      render: row => formatDateTime(row.launchTime)
    },
    { key: 'departmentCode', title: '部门代码', width: 120, align: 'center', render: row => row.departmentCode },
    { key: 'departmentName', title: '部门名称', width: 150, align: 'center', render: row => row.departmentName },
    { key: 'customerCode', title: '客户代码', width: 120, align: 'center', render: row => row.customerCode },
    {
      key: 'customerName',
      title: '客户名称',
      width: 200,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.customerName
    },
    {
      key: 'projectName',
      title: '项目名称',
      width: 200,
      align: 'center',
      ellipsis: { tooltip: true },
      render: row => row.projectName
    },
    { key: 'salesRegion', title: '销售地区', width: 120, align: 'center', render: row => row.salesRegion },
    { key: 'totalQty', title: '总数量', width: 100, align: 'center', render: row => row.totalQty ?? 0 },
    {
      key: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      render: row => enumStore.getLabel('SalesForecastStatusEnum', row.status)
    },
    {
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center'
    },
    {
      key: 'creationTime',
      title: () => $t('Common.CreationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime)
    }
  ] as Columns<Distribution.SalesForecastDto>,
  searchColumns: () => [
    { type: 'Text', field: 'number', label: '预估单号' },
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
    { type: 'Text', field: 'departmentId', label: '部门Id' },
    { type: 'Text', field: 'projectName', label: '项目名称' },
    { type: 'Text', field: 'salesCode', label: '销售代码' },
    { type: 'DatePicker', field: ['launchTimeStart', 'launchTimeEnd'], label: '销售时间' },
    { type: 'DatePicker', field: ['creationTimeStart', 'creationTimeEnd'], label: '创建时间' }
  ],
  form: {
    uniqueKeys: [],
    number: null,
    departmentId: null,
    customerId: null,
    projectName: null,
    salesCode: null,
    status: '',
    launchTimeStart: null,
    launchTimeEnd: null,
    creationTimeStart: null,
    creationTimeEnd: null
  }
});

function openDetail(row: Distribution.SalesForecastDto) {
  if (!row.id) return;
  routerPush({
    name: 'distribution_sales-forecast-detail',
    query: { title: `销售预估详情${row.number ?? ''}`, id: row.id, action: ActionEnum.DETAIL }
  });
}

const action = (id: number | null | undefined, callback: (ids: Array<number>) => void) => {
  let ids: Array<number> = [];
  if (id) {
    ids = [id];
  } else {
    ids = (form.value.uniqueKeys ?? []) as Array<number>;
    if (ids.length === 0) {
      window.$message?.error('请选择销售预估!');
      return;
    }
  }
  callback(ids);
};

const add = () => {
  routerPush({ name: 'distribution_sales-forecast-detail', query: { title: '添加销售预估', action: ActionEnum.ADD } });
};

const edit = () => {
  action(undefined, ids => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个销售预估!');
      return;
    }
    const row = data.value?.find(x => x.id === ids[0]);
    if (!row) return;
    routerPush({
      name: 'distribution_sales-forecast-detail',
      query: { title: `修改销售预估${row.number ?? ''}`, id: row.id, action: ActionEnum.EDIT }
    });
  });
};

const submit = () => {
  action(undefined, ids => {
    SalesForecastApi.submit(ids).then(() => {
      window.$message?.success('提交成功!');
      refresh();
    });
  });
};

const cancel = () => {
  action(undefined, ids => {
    SalesForecastApi.cancel(ids).then(() => {
      window.$message?.success('取消成功!');
      refresh();
    });
  });
};

const remove = () => {
  action(undefined, ids => {
    SalesForecastApi.remove(ids).then(() => {
      window.$message?.success('删除成功!');
      refresh();
    });
  });
};

const generate = () => {
  action(undefined, ids => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个销售预估!');
      return;
    }
    const row = data.value?.find(x => x.id === ids[0]);
    if (row?.status !== 'Submitted') {
      window.$message?.error('只有已提交的销售预估才能生成半成品铺货!');
      return;
    }
    SemiProductRequisitionApi.generate(ids[0]).then(res => {
      const id = Number(res.data);
      window.$message?.success('生成成功!');
      routerPush({
        name: 'distribution_semi-product-requisition-detail',
        query: { title: '半成品备货申请详情', id, action: ActionEnum.EDIT }
      });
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
          :licenses="license.SalesForecast.System_SalesForecast_Add"
          @click="add"
        >
          {{ $t('common.add') }}
        </q-button>
        <q-button
          v-if="form.status === 'Pending'"
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.SalesForecast.System_SalesForecast_Modify"
          @click="edit"
        >
          {{ $t('common.modify') }}
        </q-button>
        <q-button
          v-if="form.status === 'Pending'"
          type="success"
          icon="fluent-checkmark-24-regular"
          :licenses="license.SalesForecast.System_SalesForecast_Submit"
          @click="submit"
        >
          提交
        </q-button>
        <n-popconfirm v-if="form.status === 'Pending'" @positive-click="cancel">
          <template #trigger>
            <q-button
              type="error"
              icon="fluent-dismiss-24-regular"
              :licenses="license.SalesForecast.System_SalesForecast_Cancel"
            >
              取消
            </q-button>
          </template>
          确定取消选中的销售预估?
        </n-popconfirm>
        <n-popconfirm v-if="form.status === 'Pending'" @positive-click="remove">
          <template #trigger>
            <q-button
              type="error"
              icon="fluent-delete-28-regular"
              :licenses="license.SalesForecast.System_SalesForecast_Remove"
            >
              删除
            </q-button>
          </template>
          确定删除选中的销售预估?
        </n-popconfirm>
        <q-button
          type="primary"
          icon="fluent-apps-add-in-24-regular"
          :licenses="license.SemiProductRequisition.System_SemiProductRequisition_Add"
          @click="generate"
        >
          生成半成品铺货
        </q-button>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
