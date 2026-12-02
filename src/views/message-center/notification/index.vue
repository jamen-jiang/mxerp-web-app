<script lang="tsx" setup>
import { useEnumStore } from '@/store/modules';
import OrderNotificationView from './components/order-notification-view.vue';
import { NotificationTypeEnum } from '@/enums';
defineOptions({ name: 'Notification' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    notificationTypeDict: enumStore.getItems('NotificationTypeEnum'),
    type: NotificationTypeEnum.Order,
  };
  return data;
};

const state = reactive(initData());
</script>

<template>
  <q-view>
    <template #tabs>
      <n-tabs type="card" v-model:value="state.type">
        <n-tab :tab="item.label" :name="item.value" v-for="item in state.notificationTypeDict"></n-tab>
      </n-tabs>
      <order-notification-view v-if="state.type == NotificationTypeEnum.Order"></order-notification-view>
    </template>
  </q-view>
</template>

<style scoped lang="scss"></style>
