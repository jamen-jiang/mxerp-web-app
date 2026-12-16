<script lang="tsx" setup>
import { license } from '@/constants/license';
import OrderEventApi from '@/api/order-event';
import { useEnumStore } from '@/store/modules';
import { ActionEnum, OrderEventOrderTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'OrderEvent' });
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    orderEventOrderTypeDict: enumStore.getItems('OrderEventOrderTypeEnum'),
    orderStatusDict: [] as Array<Base.ComboBoxItem> | undefined,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Event.OrderEventDto, Base.PagedResultRequestDto>({
  api: OrderEventApi.query,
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
        return $t(`OrderEventOrderTypeEnum.${row.orderType}`);
      },
    },
    {
      key: 'orderStatus',
      title: '订单状态',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.orderType == OrderEventOrderTypeEnum.BulkOrder) {
          return $t(`BulkOrderStatusEnum.${row.orderStatus}`);
        } else if (row.orderType == OrderEventOrderTypeEnum.EndProductLeaveStockOrder) {
          return $t(`LeaveStockOrderStatusEnum.${row.orderStatus}`);
        } else if (row.orderType == OrderEventOrderTypeEnum.RetailOrder) {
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
        return row.departments?.map(d => d.name).join(',');
      },
    },
    {
      key: 'to',
      title: '指定收件人',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cc',
      title: '指定抄送人',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    OrderEventApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  routerPush({ name: 'event_order-event-detail', query: { title: '添加订单事件', action: ActionEnum.ADD } });
};
const detail = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个订单事件!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'event_order-event-detail', query: { title: `订单事件详情${row?.id ?? ''}`, id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择订单事件!');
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
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.OrderEvent.System_OrderEvent_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.OrderEvent.System_OrderEvent_Modify" @click="detail()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.OrderEvent.System_OrderEvent_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
