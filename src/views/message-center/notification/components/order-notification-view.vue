<script lang="tsx" setup>
import { license } from '@/constants/license';
import NotificationApi from '@/api/notification';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import { useNotificationStore } from '@/store/modules/notification';
import { $t } from '@/locales';
import SendMessageForm from './send-message-form.vue';
defineOptions({ name: 'OrderNotificationView' });
const notificationStore = useNotificationStore();
const initData = () => {
  let data = {};
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<MessageCenter.NotificationDto, MessageCenter.OrderNotificationRequest>({
  api: NotificationApi.orderQuery,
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
      key: 'subject',
      title: '标题',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'orderType',
      title: '订单类型',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'orderNumber',
      title: '订单号',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return (
          <QButton text type="primary" onClick={() => orderDetail(row)}>
            {row.orderNumber}
          </QButton>
        );
      },
    },
    {
      key: 'creationTime',
      title: '推送时间',
      width: 160,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'isRead',
      title: '是否已读',
      width: 100,
      align: 'center',
      render: row => {
        return <QSwitch value={row.isRead} disabled />;
      },
    },
  ],
  form: { uniqueValues: [], orderType: null, orderNumber: null, subject: null, creationTimeStart: prevMonthDate(3), creationTimeEnd: endOfDay(), isRead: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'subject',
      label: '标题',
    },
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '发送时间',
    },
    {
      type: 'Radio',
      field: 'isRead',
      label: '是否已读',
    },
  ],
});
const sendMessageFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    NotificationApi.remove(ids).then(() => {
      window.$message?.success('删除成功!');
      refresh();
    });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择通知!');
      return undefined;
    }
  }
  callBack(ids);
};
const orderDetail = (notification: MessageCenter.NotificationDto) => {
  notification.isRead = true;
  notificationStore.orderDetail(notification);
};
const showSendMessageForm = () => {
  sendMessageFormRef.value.openDialog();
};
// const exportExcel = async () => {
//   await EmailApi.export(state.request);
// };
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Notification.System_Notification_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="primary" icon="fluent:mail-48-regular" @click="showSendMessageForm">发送消息</q-button>
      </template>
    </q-table>
    <send-message-form ref="sendMessageFormRef"></send-message-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
