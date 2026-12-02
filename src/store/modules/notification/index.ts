/**
 * 定义基于pinia的store存储 设置相关的store数据（通知）
 *
 * @author Jamen
 * @since 2022-08-11
 */
import { defineStore } from 'pinia';
import NotificationApi from '@/api/notification';
import { ActionEnum, NotificationEventOrderTypeEnum, SetupStoreId } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { useRefStore } from '..';

export const useNotificationStore = defineStore(SetupStoreId.Notification, () => {
  const data = ref<MessageCenter.TopFewNotificationResponse>({});
  async function init() {
    await NotificationApi.queryTopFew().then(res => {
      data.value = res.data;
    });
  }
  async function show(notification: MessageCenter.NotificationResponse) {
    useRefStore().textViewRef.openDialog(notification.content, notification.subject);
    await read([notification.id ?? 0]);
  }
  async function orderDetail(notification: MessageCenter.NotificationResponse) {
    const { routerPush } = useRouterPush(false);
    if (notification.orderType == NotificationEventOrderTypeEnum.BulkOrder) {
      routerPush({
        name: 'sales_bulk-order-detail',
        query: { title: `批量订单详情${notification.orderNumber ?? ''}`, number: notification.orderNumber, action: ActionEnum.DETAIL },
      });
    } else if (notification.orderType == NotificationEventOrderTypeEnum.RetailOrder) {
      routerPush({
        name: 'sales_retail-order-detail',
        query: { title: `散镜订单详情${notification.orderNumber ?? ''}`, number: notification.orderNumber, action: ActionEnum.DETAIL },
      });
    }
    // else if (notification.orderType == NotificationEventOrderTypeEnum.CustomizedOrder) {
    //   routerPush({
    //     name: 'sales_customized-order-detail',
    //     query: { title: `订购单详情${notification.orderNumber ?? ''}`, number: notification.orderNumber, action: ActionEnum.DETAIL },
    //   });
    // }
    else if (notification.orderType == NotificationEventOrderTypeEnum.LeaveStockOrder) {
      routerPush({
        name: 'warehouse_leave-stock-order-detail',
        query: { title: `出库单详情${notification.orderNumber ?? ''}`, number: notification.orderNumber, action: ActionEnum.DETAIL },
      });
    }
    await read([notification.id ?? 0]);
  }
  async function toAll() {
    const { routerPush } = useRouterPush(false);
    routerPush({ name: 'message-center_notification' });
  }
  async function read(ids: Array<number>) {
    await NotificationApi.read(ids);
    await init();
  }
  return {
    data,
    init,
    show,
    orderDetail,
    toAll,
  };
});
