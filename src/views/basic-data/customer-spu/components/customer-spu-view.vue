<script lang="tsx" setup>
import CustomerGroupApi from '@/api/customer-group.js';
import CustomerSpuApi from '@/api/customer-spu';
import SalesSpuApi from '@/api/sales-spu';
import { license } from '@/constants/license';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
import { exportXlsx } from '@/utils/xlsx';
import ImageView from '@/views/common/image-view.vue';
import CustomerSpuForm from './customer-spu-form.vue';
defineOptions({ name: 'CustomerSpu' });
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const initData = () => {
  let data = {
    brands: [] as Array<BasicData.BrandDto>,
    salesSpus: [] as Array<Base.ComboBoxItem>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.CustomerSpuDto, BasicData.CustomerSpuRequest>({
  api: CustomerSpuApi.query,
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
      key: 'code',
      title: '客人产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.code,
    },
    {
      key: 'name',
      title: '客人产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.name,
    },
    {
      key: 'bagNumber',
      title: '客人产品镜袋编号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.bagNumber,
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
      key: ' customerGroupName',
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
      key: 'salesSpuCode',
      title: '销售产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuName',
      title: '销售产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'brandCode',
      title: '品牌代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandCode,
    },
    {
      key: 'brandName',
      title: '品牌名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandName,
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
    },
  ],
  form: { uniqueKeys: [], productType: props.productType, customerGroupId: null, salesSpuCode: null, code: null, name: null },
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
      type: 'Text',
      field: 'code',
      label: '客人产品代码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '客人产品名称',
    },
  ],
});
const customerSpuFormRef = ref();
const imageViewRef = ref();
const importFormRef = ref();
/** 加载基础数据,字典等 */
const init = async () => {
  await SalesSpuApi.getBasicSalesSpuComboBoxItems().then(res => {
    state.salesSpus = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const remove = async (id?: number) => {
  action(id, (ids: Array<number>) => {
    CustomerSpuApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
const add = () => {
  customerSpuFormRef.value.openDialog(props.productType);
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个客人产品!');
      return;
    }
    customerSpuFormRef.value.openDialog(props.productType, ids[0]);
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择客人产品!');
      return undefined;
    }
  }
  callBack(ids);
};
const showImage = (attachmentIds: Array<number>) => {
  imageViewRef.value.openDialog(attachmentIds);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '客人产品列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.CustomerSpu.System_CustomerSpu_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.CustomerSpu.System_CustomerSpu_Modify" split @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.CustomerSpu.System_CustomerSpu_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <customer-spu-form ref="customerSpuFormRef" @refresh="refresh"></customer-spu-form>
    <image-view ref="imageViewRef"></image-view>
    <import-form ref="importFormRef" title="客人产品导入" :export="CustomerSpuApi.exportTemplate" :import="file => CustomerSpuApi.import(productType, file)" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
