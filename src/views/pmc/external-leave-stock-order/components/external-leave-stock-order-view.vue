<script lang="tsx" setup>
import { CSSProperties } from 'vue';
import { license } from '@/constants/license';
import ExternalLeaveStockOrderApi from '@/api/external-leave-stock-order';
import dayjs from 'dayjs';
import { useEnumStore } from '@/store/modules';
import StoreApi from '@/api/store';
import SalesSpuApi from '@/api/sales-spu';
import { ActionEnum, ExternalLeaveStockOrderStatusEnum, WorkStepEnum } from '@/enums';
import AddExternalLeaveStockOrderTrackingForm from './add-external-leave-stock-order-tracking-form.vue';
import { useRouterPush } from '@/hooks/common/router';
import WorkStepApi from '@/api/work-step';
import { print } from '@/utils/print';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import { exportXlsx } from '@/utils/xlsx';
import CustomerGroupApi from '@/api/customer-group';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'ExternalLeaveStockOrder' });
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const initData = () => {
  let data = {
    salesSpus: [] as Base.ComboBoxItem[],
    externalLeaveStockOrderStatusDict: enumStore.getItems('ExternalLeaveStockOrderStatusEnum'),
    workSteps: [] as Array<BasicData.WorkStepDto>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  isLoad: true,
});
// const salesLensProps = useSelect<BasicData.SalesLensResponse, BasicData.GetBasicSalesLensesRequest>({
//   api: SalesLensApi.getBasicSalesLenses,
//   searchValue: 'code',
//   form: { uniqueKeys: [], productType: ProductTypeEnum.EndProduct, customerId: null, code: null },
//   isLoad: true,
// });
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueKeys: [], code: null },
  isLoad: true,
});
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<PMC.ExternalLeaveStockOrderDto, PMC.ExternalLeaveStockOrderRequest>({
  api: ExternalLeaveStockOrderApi.query,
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
      fixed: 'left',
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'isPrinted',
      title: '是否打印',
      width: 80,
      align: 'center',
      fixed: 'left',
      render: row => {
        return <QSwitch value={row.isPrinted} disabled />;
      },
    },
    {
      key: 'number',
      title: '外部出库单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => detail(row.id)}>
            {row.number}
          </QButton>
        );
      },
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerPONumber',
      title: '客户PO号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeCode,
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeName,
    },
    {
      key: 'customerGroupCode',
      title: '客户分组代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerGroupCode,
    },
    {
      key: 'customerGroupName',
      title: '客户分组名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerGroupName,
    },
    {
      key: 'salesSpuCode',
      title: '销售产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCode,
    },
    {
      key: 'salesSpuName',
      title: '销售产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuName,
    },
    // {
    //   key: 'salesLens_Description',
    //   title: '销售产品描述',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => row.salesLens_Description,
    // },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCode,
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuName,
    },
    // {
    //   key: 'product_Description',
    //   title: '产品描述',
    //   width: 120,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => row.product_Description,
    // },
    {
      key: 'supplierCode',
      title: '供应商代码',
      width: 90,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCode,
    },
    {
      key: 'orderOn',
      title: '来单时间',
      width: 160,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => formatDateTime(row.orderOn),
    },
    {
      key: 'deliveryOn',
      title: '预出货时间',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => (!row.deliveryOn ? '' : dayjs(row.deliveryOn).format('YYYY-MM-DD')),
    },
    {
      key: 'orderQty',
      title: '来单数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'qty',
      title: '已出货数量',
      width: 100,
      align: 'center',
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`ExternalLeaveStockOrderStatusEnum.${row.status}`);
      },
    },
    {
      key: 'outDepartmentName',
      title: 'Out',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentExternalLeaveStockOrderTracking?.outDepartmentName,
    },
    {
      key: 'inDepartmentName',
      title: 'In',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentExternalLeaveStockOrderTracking?.inDepartmentName,
    },
    {
      key: 'workStepName',
      title: '工序',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentExternalLeaveStockOrderTracking?.workStepName,
    },
    {
      key: 'reason',
      title: '扫描原因',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentExternalLeaveStockOrderTracking?.reason,
    },
    {
      key: 'workStepCreationTime',
      title: '操作时间',
      width: 160,
      align: 'center',
      render: row => (!row.currentExternalLeaveStockOrderTracking?.creationTime ? '' : dayjs(row.currentExternalLeaveStockOrderTracking?.creationTime).format('YYYY-MM-DD HH:mm:ss:SSS')),
    },
    {
      key: 'songCangKu',
      title: '送仓库',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.songCangKu) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.songCangKu} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.送仓库)} />;
      },
    },
    {
      key: 'faLiao',
      title: '发料',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.faLiao) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.faLiao} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.发料)} />;
      },
    },
    {
      key: 'kouZhang',
      title: '扣账',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.kouZhang) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.kouZhang} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.扣账)} />;
      },
    },
    {
      key: 'songBaoZhuang',
      title: '送包装',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.songBaoZhuang) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.songBaoZhuang} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.送包装)} />;
      },
    },
    {
      key: 'etc',
      title: 'ETC',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.etc) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.etc} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.ETC)} />;
      },
    },
    {
      key: 'daMai',
      title: '打唛',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.daMai) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.daMai} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.打唛)} />;
      },
    },
    {
      key: 'huangYou',
      title: '黄油',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.huangYou) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.huangYou} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.黄油)} />;
      },
    },
    {
      key: 'daYinTiaoMa',
      title: '打印条码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.daYinTiaoMa) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.daYinTiaoMa} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.打印条码)} />;
      },
    },
    {
      key: 'huanJingDai',
      title: '换镜袋',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.huanJingDai) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.huanJingDai} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.换镜袋)} />;
      },
    },
    {
      key: 'tieBeiTie',
      title: '贴背贴',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.tieBeiTie) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.tieBeiTie} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.贴背贴)} />;
      },
    },
    {
      key: 'daBao',
      title: '打包',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.daBao) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.daBao} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.打包)} />;
      },
    },
    {
      key: 'chuHuoJianCha',
      title: '出货检查',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.chuHuoJianCha) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.chuHuoJianCha} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.出货检查)} />;
      },
    },
    {
      key: 'zhuangXiangMingXi',
      title: '装箱明细',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.zhuangXiangMingXi) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.zhuangXiangMingXi} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.装箱明细)} />;
      },
    },
    {
      key: 'fengXiang',
      title: '封箱',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.fengXiang) ? 'Y' : 'N';
      },
      render: row => {
        return <QSwitch value={row.fengXiang} disabled railStyle={({ checked }) => railStyle(checked, row.id ?? 0, WorkStepEnum.封箱)} />;
      },
    },
    {
      key: 'finishedTime',
      title: '完成时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.finishedTime),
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
  ],
  form: {
    uniqueKeys: [],
    productType: props.productType,
    number: null,
    customerOrderNumber: null,
    customerPONumber: null,
    storeId: null,
    customerGroupId: null,
    salesSpuCode: null,
    spuId: null,
    orderOnStart: null,
    orderOnEnd: null,
    deliveryOnStart: null,
    deliveryOnEnd: null,
    creationTimeStart: null,
    creationTimeEnd: null,
    finishedTimeStart: null,
    finishedTimeEnd: null,
    status: ExternalLeaveStockOrderStatusEnum.Pending,
    noInputWorkStepId: null,
    inputWorkStepId: null,
    creator: null,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'number',
      label: '外部出库单号',
    },
    {
      type: 'Text',
      field: 'customerOrderNumber',
      label: '客户单号',
    },
    {
      type: 'Text',
      field: 'customerPONumber',
      label: '客户PO号',
    },
    {
      type: 'Select',
      field: 'storeId',
      label: '门店',
      componentProps() {
        return {
          options: storeProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: storeProps.scroll,
          onSearch: storeProps.search,
          renderLabel: (option: BasicData.StoreDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'customerGroupId',
      label: '客户分组',
      componentProps() {
        return {
          options: state.customerGroups,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.CustomerGroupDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'salesSpuCode',
      label: '销售产品',
      componentProps() {
        return {
          options: state.salesSpus,
          // labelField: 'code',
          // valueField: 'code',
        };
        // return {
        //   options: salesLensProps.options.value,
        //   valueField: 'id',
        //   onScroll: salesLensProps.scroll,
        //   onSearch: salesLensProps.search,
        //   renderLabel: (option: BasicData.SalesLensResponse) => `${option.code}(${option.customerCode})`,
        // };
      },
    },
    {
      type: 'Select',
      field: 'spuId',
      label: '产品',
      componentProps() {
        return {
          options: spuProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: spuProps.scroll,
          onSearch: spuProps.search,
          renderLabel: (option: BasicData.SpuDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'noInputWorkStepId',
      label: '未录入工序',
      componentProps() {
        return {
          options: state.workSteps,
          valueField: 'id',
          labelField: 'name',
          renderLabel: (option: BasicData.WorkStepDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'inputWorkStepId',
      label: '已录入工序',
      componentProps() {
        return {
          options: state.workSteps,
          valueField: 'id',
          labelField: 'name',
          renderLabel: (option: BasicData.WorkStepDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Text',
      field: 'creator',
      label: '创建人',
    },
    {
      type: 'DatePicker',
      field: ['orderOnStart', 'orderOnEnd'],
      label: '来单时间',
    },
    {
      type: 'DatePicker',
      field: ['deliveryOnStart', 'deliveryOnEnd'],
      label: '预出货时间',
    },
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '创建时间',
    },
    {
      type: 'DatePicker',
      field: ['finishedTimeStart', 'finishedTimeEnd'],
      label: '完成时间',
    },
  ],
});
const importFormRef = ref();
const cancelFormRef = ref();
const addExternalLeaveStockOrderTrackingFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await WorkStepApi.getBasicWorkSteps().then(res => {
    state.workSteps = res.data;
  });
  await SalesSpuApi.getBasicSalesSpuComboBoxItems(props.productType).then(res => {
    state.salesSpus = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const add = () => {
  routerPush({ name: 'pmc_external-leave-stock-order-detail', query: { title: '添加外部出库单', action: ActionEnum.ADD, productType: props.productType } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个外部出库单!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'pmc_external-leave-stock-order-detail', query: { title: '外部出库单详情' + (row?.number ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const cancel = (id?: number) => {
  action(id, (ids: Array<number>) => {
    cancelFormRef.value.openDialog(ids);
  });
};
const billPrint = (id?: number) => {
  action(id, (ids: Array<number>) => {
    ExternalLeaveStockOrderApi.exportBill(ids).then(res => {
      print(res);
    });
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择外部出库单!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '外部出库单列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
const showTrackingForm = () => {
  addExternalLeaveStockOrderTrackingFormRef.value.openDialog();
};
const railStyle = (checked: boolean, id: number, workStepName: WorkStepEnum) => {
  const style: CSSProperties = {};
  if (checked) {
    let externalLeaveStockOrder = data.value?.find(x => x.id == id);
    if (externalLeaveStockOrder) {
      let orderTracking = externalLeaveStockOrder.externalLeaveStockOrderTrackings?.find(x => x.workStepName == workStepName);
      if (orderTracking) {
        style.background = '#52c41a';
      }
    }
  }
  return style;
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.status" hasDefault @update:value="refresh">
        <n-tab v-for="item in state.externalLeaveStockOrderStatusDict" :tab="$t(`ExternalLeaveStockOrderStatusEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button
          type="warning"
          icon="fluent-draw-shape-24-regular"
          :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Modify"
          v-if="form.status == ExternalLeaveStockOrderStatusEnum.Pending"
          @click="detail()"
        >
          修改
        </q-button>
        <q-button
          type="danger"
          icon="fluent-backspace-24-regular"
          :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Cancel"
          @click="cancel()"
          v-if="form.status == ExternalLeaveStockOrderStatusEnum.Pending"
        >
          取消
        </q-button>
        <q-button type="warning" icon="fluent-apps-add-in-24-regular" @click="showTrackingForm" :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_AddTracking">
          工序录入
        </q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel" :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Import">
          {{ $t('common.import') }}
        </q-button>
        <n-popconfirm @positive-click="billPrint()">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印跟踪表</q-button>
          </template>
          是否打印跟踪表?
        </n-popconfirm>
      </template>
    </q-table>
    <import-form
      ref="importFormRef"
      title="外部出库单导入"
      :export="ExternalLeaveStockOrderApi.exportTemplate"
      :import="file => ExternalLeaveStockOrderApi.import(props.productType, file)"
      @refresh="refresh"
    ></import-form>
    <AuditActionForm
      ref="cancelFormRef"
      title="取消"
      :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_Cancel"
      :audit-action="ExternalLeaveStockOrderApi.cancel"
      @refresh="refresh"
    ></AuditActionForm>
    <AddExternalLeaveStockOrderTrackingForm ref="addExternalLeaveStockOrderTrackingFormRef"></AddExternalLeaveStockOrderTrackingForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
