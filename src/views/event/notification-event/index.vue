<script lang="tsx" setup>
import { license } from '@/constants/license';
import NotificationEventForm from './components/notification-event-form.vue';
import { NTag } from 'naive-ui';
import NotificationEventApi from '@/api/notification-event';
import { useEnumStore } from '@/store/modules';
import { NotificationEventOrderTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'NotificationEvent' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    orderEventOrderTypeDict: enumStore.getItems('NotificationEventOrderTypeEnum'),
    orderStatusDict: [] as Array<Base.ComboBoxItem> | undefined,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Event.NotificationEventDto, Base.PagedResultRequestDto>({
  api: NotificationEventApi.query,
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
      key: 'orderType',
      title: '订单类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`NotificationEventOrderTypeEnum.${row.orderType}`);
      },
    },
    {
      key: 'orderStatus',
      title: '订单状态',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.orderType == NotificationEventOrderTypeEnum.BulkOrder) {
          return $t(`BulkOrderStatusEnum.${row.orderStatus}`);
        } else if (row.orderType == NotificationEventOrderTypeEnum.LeaveStockOrder) {
          return $t(`LeaveStockOrderStatusEnum.${row.orderStatus}`);
        }
        //  else if (row.orderType == NotificationEventOrderTypeEnum.CustomizedOrder) {
        //   return $t(`CustomizedOrderStatusEnum.${row.orderStatus}`);
        // }
        else if (row.orderType == NotificationEventOrderTypeEnum.RetailOrder) {
          return $t(`RetailOrderStatusEnum.${row.orderStatus}`);
        } else {
          return '';
        }
      },
    },
    {
      key: 'departmentNames',
      title: '指定部门',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render(row) {
        return row.departmentNames?.join(',');
      },
    },
    {
      key: 'subject',
      title: '标题',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'template',
      title: '模版',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center',
    },
    {
      key: 'creationTime',
      title: () => $t('Common.CreationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'lastModifier',
      title: () => $t('Common.LastModifier'),
      width: 100,
      align: 'center',
    },
    {
      key: 'lastModificationTime',
      title: () => $t('Common.LastModificationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.lastModificationTime),
    },
  ],
});
const notificationEventFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    NotificationEventApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  notificationEventFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个通知事件配置!');
      return;
    }
    notificationEventFormRef.value.openDialog(ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择通知事件配置!');
      return undefined;
    }
  }
  callBack(ids);
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.NotificationEvent.System_NotificationEvent_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.NotificationEvent.System_NotificationEvent_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.NotificationEvent.System_NotificationEvent_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>

    <notification-event-form ref="notificationEventFormRef" @refresh="refresh"></notification-event-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
