<script lang="tsx" setup>
import { license } from '@/constants/license';
import SMDCustomerApi from '@/api/smd-customer';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'SMDCustomer' });
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.SMDCustomerDto, BasicData.SMDCustomerRequest>({
  api: SMDCustomerApi.query,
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
      key: 'parentCustomerCode',
      title: '父级客户代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'code',
      title: '客户代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'sender',
      title: '寄件人',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'senderTelephone',
      title: '寄件人电话号码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'senderAddress',
      title: '寄件人地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'recipientCompany',
      title: '收件人公司',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'recipient',
      title: '收件人',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'recipientTelephone',
      title: '收件人电话号码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'recipientAddress',
      title: '收件人地址',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'payMode',
      title: '付款方式',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'consignmentPaymentMonthlySettlementCardNumber',
      title: '寄付月结卡号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'consignmentGoods',
      title: '托寄物品',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'consignmentGoodsContent',
      title: '托寄物品内容',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'consignmentGoodsCode',
      title: '托寄物品编码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'consignmentGoodsQty',
      title: '托寄物品数量',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'qty',
      title: '件数',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'actualWeight',
      title: '实际重量',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'chargeableWeight',
      title: '计费重量',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
    },
    {
      key: 'isCollectionOnDelivery',
      title: '是否代收货款',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'collectionOnDeliveryAmount',
      title: '代收货款金额',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'collectionCardNumber',
      title: '代收卡号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isInsured',
      title: '是否保价',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'insuredAmount',
      title: '保价金额',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'standardizedPackaging',
      title: '标准化包装',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'otherAmount',
      title: '其他费用',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'personalizedPackaging',
      title: '个性化包装',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isSelfPickup',
      title: '是否自取',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isSignTheReceipt',
      title: '是否签回单',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isScheduledDelivery',
      title: '是否定时派送',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'deliveryDate',
      title: '派送日期',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => formatDateTime(row.deliveryDate),
    },
    {
      key: 'deliveryTimeSpan',
      title: '派送时段',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isElectronicAcceptance',
      title: '是否电子验收',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'photoType',
      title: '拍照类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isPolicyDelivery',
      title: '是否保单配送',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isPhotoVerification',
      title: '是否拍照验证',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isFragile',
      title: '是否易碎件',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'fragileAmount',
      title: '易碎金额',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isSpecialDeliveryReceipt',
      title: '是否票据专送',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isOverlengthAndOverweightService',
      title: '是否超长超重服务',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'overlengthAndOverweightServiceAmount',
      title: '超长超重服务费',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'isDoorToDoorInstallation',
      title: '是否上门安装',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'installationType',
      title: '安装类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'receiver',
      title: '收件员',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'senderSignature',
      title: '寄方签名',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'senderDate',
      title: '寄件日期',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => formatDateTime(row.senderDate),
    },
    {
      key: 'signForSMSNotification',
      title: '签收短信通知',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'deliverySMSToWarehouse',
      title: '派件出仓短信',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'senderRemark',
      title: '寄方备注',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'long',
      title: '长',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'wide',
      title: '宽',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'tall',
      title: '高',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'extendedField1',
      title: '扩展字段1',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'extendedField2',
      title: '扩展字段2',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'extendedField3',
      title: '扩展字段3',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'extendedField4',
      title: '扩展字段4',
      width: 100,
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
  form: { uniqueValues: [], code: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'code',
      label: '客户代码',
    },
  ],
});
const importFormRef = ref();
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择苏明达客户!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  await SMDCustomerApi.export(form.value);
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel" :licenses="license.SMDCustomer.System_SMDCustomer_Export">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel" :licenses="license.SMDCustomer.System_SMDCustomer_Import">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <import-form ref="importFormRef" title="苏明达客户导入" :import="SMDCustomerApi.import" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
