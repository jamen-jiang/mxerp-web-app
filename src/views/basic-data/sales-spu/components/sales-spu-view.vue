<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group';
import SalesSpuApi from '@/api/sales-spu';
import SpuApi from '@/api/spu';
import WarehouseApi from '@/api/warehouse';
import { Columns } from '@/components/table/types';
import { license } from '@/constants/license';
import { ActionEnum, AttributeScopeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { useAttributeStore, useAuthStore } from '@/store/modules';
import { formatDateTime } from '@/utils/date';
import { useEventBus } from '@/utils/event-bus';
import { exportXlsx } from '@/utils/xlsx';
import ImageView from '@/views/common/image-view.vue';
defineOptions({ name: 'SalesSpu' });
useEventBus('sales-spu-change', () => refresh());
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const { routerPush } = useRouterPush();
const attributeStore = useAttributeStore();
const authStore = useAuthStore();
const initData = () => {
  let data = {
    warehouses: [] as Array<BasicData.WarehouseDto>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType, uniqueKeys: [], code: null },
  isLoad: true,
});
const getColumns = () => {
  let columns: Columns<BasicData.SalesSpuDto> = [];
  columns.push(
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      type: 'expand',
      width: 30,
      fixed: 'left',
      renderExpand: row => {
        return <QTable flexHeight={false} data={row.salesSpuAssignItems} rowKey={(row: BasicData.SalesSpuAssignItemDto) => row.id ?? 0} columns={detailColumns.value}></QTable>;
      },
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
      key: 'customerGroupCode',
      title: '客户组代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.customerGroupCode,
    },
    {
      key: 'customerGroupName',
      title: '客户组名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.customerGroupName,
    },
    {
      key: 'code',
      title: '销售产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'name',
      title: '销售产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'description',
      title: '销售产品描述',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.description,
    },
    {
      key: 'bulkOrderPacketInfo',
      title: '批量订单包装信息',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'retailOrderPacketInfo',
      title: '散镜订单包装信息',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'price',
      title: '价格',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (hasPermission.value) {
          return row.price;
        }
        return '***';
      },
    },
    {
      key: 'currencyCode',
      title: '币种代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currencyCode,
    }
  );
  attributeStore.attributes
    .filter(x => x.scope == AttributeScopeEnum.SalesSpu && x.productType == props.productType)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      columns.push({
        key: item.code!,
        title: item.name!,
        width: 150,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => {
          const value = row.attributes ? row.attributes[item.code!] : null;
          if (value && value instanceof Array) {
            return value.join(',');
          }
          return value;
        },
      });
    });
  columns.push(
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
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 130,
      align: 'center',
      fixed: 'right',
      render: row => {
        if (row.attachmentIds && row.attachmentIds.length > 0) {
          return (
            <QButton type="primary" size="tiny" onClick={() => showImage(row.attachmentIds!)}>
              查看镜袋图片
            </QButton>
          );
        }
      },
    }
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.SalesSpuDto, BasicData.SalesSpuRequest>({
  api: SalesSpuApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: getColumns(),
  form: { uniqueKeys: [], productType: props.productType, customerGroupId: null, code: null, spuId: null, warehouseId: null },
  searchColumns: () => [
    {
      type: 'Select',
      field: 'customerGroupId',
      label: '客户组',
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
      type: 'Text',
      field: 'code',
      label: '销售产品代码',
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
      field: 'warehouseId',
      label: '仓库',
      componentProps() {
        return {
          options: state.warehouses,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.WarehouseDto) => `${option.code}(${option.name})`,
        };
      },
    },
  ],
});
const detailColumns = ref<Columns<BasicData.SalesSpuAssignItemDto>>([
  {
    key: 'sequence',
    title: '序列',
    width: 60,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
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
  {
    key: 'spuDescription',
    title: '产品描述',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.spuDescription,
  },
  {
    key: 'warehouseCode',
    title: '仓库代码',
    width: 80,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.warehouseCode,
  },
  {
    key: 'warehouseName',
    title: '仓库名称',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => row.warehouseName,
  },
  {
    key: 'isPriorityCustomized',
    title: '是否优先订购',
    width: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => {
      return <QSwitch value={row.isPriorityCustomized} disabled />;
    },
  },
  // {
  //   key: 'workSteps',
  //   title: '工序列表',
  //   width: 100,
  //   align: 'center',
  //   ellipsis: {
  //     tooltip: true,
  //   },
  //   fixed: 'left',
  //   render: row => row.workSteps?.map(item => item.code).join(','),
  // },
]);
const imageViewRef = ref();
const importFormRef = ref();
const importSalesSpuPriceFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    SalesSpuApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  routerPush({ name: 'basic-data_sales-spu-detail', query: { title: '添加销售产品', action: ActionEnum.ADD, productType: props.productType } });
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个销售产品!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'basic-data_sales-spu-detail', query: { title: '销售产品详情' + (row?.code ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择销售产品!');
      return undefined;
    }
  }
  callBack(ids);
};
const showImage = (attachmentIds: Array<number>) => {
  imageViewRef.value.openDialog(attachmentIds);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '销售产品列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
// const exportSalesLensDetailExcel = async () => {
//   await SalesLensApi.exportSalesLensDetail(state.request);
// };
const exportSalesSpuSpecificInfosExcel = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    SalesSpuApi.exportSalesSpuSpecificInfos(ids);
  });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
// const importSalesLensDetailsExcel = async () => {
//   importSalesLensDetailsFormRef.value.openDialog();
// };
const importSalesSpuPriceExcel = async () => {
  importSalesSpuPriceFormRef.value.openDialog();
};
const hasPermission = computed(() => {
  if ((authStore.userInfo.roleIds?.indexOf(1) ?? -1) != -1 || (authStore.userInfo.roles?.map(x => x.name)?.indexOf('香港财务部') ?? -1) != -1) {
    return true;
  }
  return false;
});
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.SalesSpu.System_SalesSpu_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.SalesSpu.System_SalesSpu_Modify" split @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.SalesSpu.System_SalesSpu_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportSalesSpuSpecificInfosExcel()">导出销售产品具体信息列表</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" :licenses="license.SalesSpu.System_SalesSpu_SalesSpuPriceImport" @click="importSalesSpuPriceExcel">
          导入销售产品价格列表
        </q-button>
      </template>
    </q-table>
    <image-view ref="imageViewRef"></image-view>
    <import-form
      ref="importFormRef"
      title="销售产品导入"
      :export="() => SalesSpuApi.exportTemplate(props.productType)"
      :import="file => SalesSpuApi.import(props.productType, file)"
      @refresh="refresh"
    ></import-form>
    <!-- <import-form
      ref="importSalesLensDetailsFormRef"
      title="销售产品的产品导入"
      :export="SalesLensApi.exportSalesLensDetailTemplate"
      :import="SalesLensApi.importSalesLensDetails"
      @refresh="query"
    ></import-form> -->
    <import-form
      ref="importSalesSpuPriceFormRef"
      title="销售产品价格导入"
      :export="SalesSpuApi.exportSalesSpuPriceTemplate"
      :import="file => SalesSpuApi.importSalesSpuPrice(props.productType, file)"
      @refresh="refresh"
    ></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
