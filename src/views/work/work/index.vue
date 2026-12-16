<script lang="tsx" setup>
import { license } from '@/constants/license';
import { $t } from '@/locales';
import WorkApi from '@/api/work';
import { ActionEnum, WorkBusinessTypeEnum, WorkTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import HandleForm from './components/handle-form.vue';
import { useEnumStore } from '@/store/modules';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
defineOptions({ name: 'Work' });
const { routerPush } = useRouterPush();
const props = defineProps({
  type: {
    type: String,
    require: true,
    default: WorkTypeEnum.ToDo,
  },
  enableTabs: {
    type: Boolean,
    default: false,
  },
});
const enumStore = useEnumStore();
const initData = () => {
  let data = { workStatusDict: enumStore.getItems('WorkStatusEnum'), workBusinessTypeDict: enumStore.getItems('WorkBusinessTypeEnum') };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Work.WorkDto, Work.WorkRequest>({
  api: WorkApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'name',
      title: '工作名称',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return `${row.name}`;
      },
    },
    {
      key: 'businessType',
      title: '业务类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.businessType ? $t(`WorkBusinessTypeEnum.${row.businessType}`) : row.businessType;
      },
    },
    {
      key: 'businessNumber',
      title: '业务编号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => businessDetail(row)}>
            {row.businessNumber}
          </QButton>
        );
      },
    },
    {
      key: 'currentTask',
      title: '当前任务',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.currentTask ? $t(`TaskEnum.${row.currentTask}`) : row.currentTask;
      },
    },
    {
      key: 'status',
      title: '状态',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`WorkStatusEnum.${row.status}`);
      },
    },
    // {
    //   key: 'remark',
    //   title: () => $t('Common.Remark'),
    //   width: 250,
    //   align: 'center',
    // },
    {
      key: 'creator',
      title: '申请人',
      width: 100,
      align: 'center',
    },
    {
      key: 'creationTime',
      title: '申请时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    // {
    //   key: 'lastModifier',
    //   title: () => $t('Common.LastModifier'),
    //   width: 100,
    //   align: 'center',
    // },
    // {
    //   key: 'lastModificationTime',
    //   title: () => $t('Common.LastModificationTime'),
    //   width: 160,
    //   align: 'center',
    // },
  ],
  form: {
    uniqueValues: [],
    type: props.type,
    status: '',
    name: null,
    businessType: null,
    businessNumber: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'name',
      label: '工作名称',
    },
    {
      type: 'Text',
      field: 'businessNumber',
      label: '业务编号',
    },
    {
      type: 'Select',
      field: 'businessType',
      label: '业务类型',
      componentProps() {
        return { options: state.workBusinessTypeDict };
      },
    },
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '申请时间',
    },
  ],
});
const handleFormRef = ref();
const showHandleForm = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个工作!');
      return;
    }
    const work = data.value?.find(x => x.id == ids[0]);
    handleFormRef.value.openDialog(work?.workflowId);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [];
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues ?? [];
    if (ids.length <= 0) {
      window.$message?.error('请选择工作!');
      return undefined;
    }
  }
  callBack(ids);
};
const terminate = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个工作!');
      return;
    }
    WorkApi.terminate(ids[0]).then(async () => {
      await refresh();
    });
  });
};
const businessDetail = (row: Work.WorkDto) => {
  if (row.businessType == WorkBusinessTypeEnum.PurchaseRequisitionOrder) {
    routerPush({ name: 'purchase-requisition_purchase-requisition-order-detail', query: { title: `申购单详情${row.businessNumber}`, id: row?.businessId, action: ActionEnum.DETAIL } });
  }
};
onMounted(() => {});
</script>

<template>
  <q-view>
    <template #tabs v-if="enableTabs">
      <q-tabs v-model:value="form.status" hasDefault @update:value="refresh">
        <n-tab v-for="item in state.workStatusDict" :tab="$t(`WorkStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="danger" icon="fluent-archive-settings-32-regular" :licenses="license.Work.System_Work_Handle" @click="showHandleForm()" v-if="props.type == WorkTypeEnum.ToDo">处理</q-button>
        <n-popconfirm v-if="props.type == WorkTypeEnum.MyPublish" @positive-click="terminate()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Work.System_Work_Terminate">终止</q-button>
          </template>
          是否终止?
        </n-popconfirm>
      </template>
    </q-table>
    <handle-form ref="handleFormRef" @refresh="refresh"></handle-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
