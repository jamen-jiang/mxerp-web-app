<script lang="tsx" setup>
import { license } from '@/constants/license';
import EmailApi from '@/api/email';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import EmailForm from './components/email-form.vue';
import { useRefStore } from '@/store/modules';
import { $t } from '@/locales';
defineOptions({ name: 'Email' });
const initData = () => {
  let data = {};
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<MessageCenter.EmailDto, MessageCenter.EmailRequest>({
  api: EmailApi.query,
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
      key: 'from',
      title: '发送人邮箱',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'name',
      title: '发送人名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'to',
      title: '收件人',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cc',
      title: '抄送人',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
      key: 'content',
      title: '内容',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.content) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.content ?? '')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
    {
      key: 'emailAttachments',
      title: '附件',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.emailAttachments?.map(x => x.fileName).join(',');
      },
    },
    {
      key: 'sendedTime',
      title: '发送时间',
      width: 160,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => formatDateTime(row.sendedTime),
    },
    {
      key: 'isSuccess',
      title: '是否成功',
      width: 100,
      align: 'center',
      render: row => {
        return <QSwitch value={row.isSuccess} disabled />;
      },
    },
    {
      key: 'errorMessage',
      title: '错误信息',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.errorMessage) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.errorMessage ?? '')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
    {
      key: 'exception',
      title: '异常信息',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (row.exception) {
          return (
            <QButton type="primary" size="tiny" onClick={() => show(row.exception ?? '')}>
              {$t('common.show')}
            </QButton>
          );
        }
      },
    },
  ],
  form: { uniqueKeys: [], to: null, cc: null, subject: null, from: null, name: null, sendedTimeStart: prevMonthDate(3), sendedTimeEnd: endOfDay(), isSuccess: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'to',
      label: '收件人',
    },
    {
      type: 'Text',
      field: 'cc',
      label: '抄送人',
    },
    {
      type: 'Text',
      field: 'from',
      label: '发送人邮箱',
    },
    {
      type: 'Text',
      field: 'name',
      label: '发送人名称',
    },
    {
      type: 'Text',
      field: 'subject',
      label: '标题',
    },
    {
      type: 'DatePicker',
      field: ['sendedTimeStart', 'sendedTimeEnd'],
      label: '操作时间',
    },
    {
      type: 'Radio',
      field: 'isSuccess',
      label: '是否成功',
    },
  ],
});
const emailFormRef = ref();
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    EmailApi.remove(ids).then(() => {
      window.$message?.success('删除成功!');
      refresh();
    });
  });
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个邮件!');
      return;
    }
    emailFormRef.value.openDialog(ids[0]);
  });
};
const resend = (id?: number) => {
  action(id, async (ids: Array<number>) => {
    await EmailApi.resend(ids).then(() => {
      window.$message?.success('重发成功!');
      refresh();
    });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择邮件!');
      return undefined;
    }
  }
  callBack(ids);
};
const show = (str: string) => {
  useRefStore().textViewRef.openDialog(str);
};
// const exportExcel = async () => {
//   await EmailApi.export(state.request);
// };
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Email.System_Email_Modify" @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="resend()">
          <template #trigger>
            <q-button type="error" icon="fluent-apps-add-in-24-regular" :licenses="license.Email.System_Email_Resend">重发</q-button>
          </template>
          是否重发?
        </n-popconfirm>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Email.System_Email_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <!-- <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button> -->
      </template>
    </q-table>
    <email-form ref="emailFormRef" @refresh="refresh"></email-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
