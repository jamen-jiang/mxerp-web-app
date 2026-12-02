<script setup lang="ts">
import { NotificationTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useEnumStore } from '@/store/modules';
import { useNotificationStore } from '@/store/modules/notification';
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
// import { $t } from '@/locales';
const popoverRef = ref();
defineOptions({
  name: 'ToDoWork',
});
const initData = () => ({
  notificationTypeDict: enumStore.getItems('NotificationTypeEnum'),
  type: NotificationTypeEnum.Order,
});
const state = reactive(initData());
const notificationStore = useNotificationStore();
// const show = (notification: MessageCenter.Notification.NotificationResponse) => {
//   popoverRef.value.setShow(false);
//   notificationStore.show(notification);
// };
const orderDetail = (notification: MessageCenter.NotificationResponse) => {
  popoverRef.value.setShow(false);
  notificationStore.orderDetail(notification);
};
const toAll = () => {
  routerPush({ name: 'message-center_notification' });
};
const count = (type: string) => {
  if (type == NotificationTypeEnum.Order) return notificationStore.data.orderNotification?.totalCount ?? 0;
  return 0;
};
</script>

<template>
  <NBadge :value="notificationStore.data.totalCount ?? 0" :max="99" :offset="[-10, 8]">
    <ButtonIcon tooltip-content="待办工作" tooltip-placement="left">
      <SvgIcon icon="fluent:alert-48-regular" />
    </ButtonIcon>
  </NBadge>
</template>

<style lang="scss">
// .notification {
//   .notification-header,
//   .notification-footer {
//     padding: 5px;
//   }
// }
</style>
