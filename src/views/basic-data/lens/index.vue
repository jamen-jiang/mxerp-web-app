<script lang="tsx" setup>
import { license } from '@/constants/license';
import LensForm from './components/lens-form.vue';
import LensApi from '@/api/lens';
import SupplierApi from '@/api/supplier';
import { useAuthStore } from '@/store/modules';
import { $t } from '@/locales';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'Lens' });
const authStore = useAuthStore();
const initData = () => {
  let data = {
    suppliers: [] as Array<BasicData.SupplierDto>,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.LensDto, BasicData.LensRequest>({
  api: LensApi.query,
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
      title: '镜种代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'name',
      title: '镜种名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'description',
      title: '镜种描述',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'supplierCode',
      title: '供应商代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.supplierCode;
      },
    },
    {
      key: 'supplierName',
      title: '供应商名称',
      width: 300,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.supplierName;
      },
    },
    {
      key: 'brand',
      title: '镜种品牌',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brand,
    },
    {
      key: 'type',
      title: '镜种类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.type,
    },
    {
      key: 'material',
      title: '镜片材料',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.material,
    },
    {
      key: 'maxSPH',
      title: '最大SPH',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'minSPH',
      title: '最小SPH',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'maxCYL',
      title: '最大CYL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'minCYL',
      title: '最小CYL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'maxADD',
      title: '最大ADD',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'minADD',
      title: '最小ADD',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'size',
      title: 'Size',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'purchasePrice',
      title: '采购价格',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        if (hasPermission.value) {
          return row.purchasePrice;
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
    },
    {
      key: 'unit',
      title: '单位',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'refraction',
      title: '折射率',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.refraction,
    },
    {
      key: 'technology',
      title: '工艺特点',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.technology,
    },
    {
      key: 'focus',
      title: '焦点',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.focus,
    },
    {
      key: 'texture',
      title: '材质',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.texture,
    },
    {
      key: 'specialApply',
      title: '特殊应用',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.specialApply,
    },
    {
      key: 'shelf1',
      title: '货架1',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.shelf1,
    },
    {
      key: 'shelf2',
      title: '货架2',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.shelf2,
    },
    {
      key: 'isEnable',
      title: '是否启用',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isEnable} disabled />;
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
  form: { uniqueValues: [], code: null, name: null, creator: null, creationTimeStart: null, creationTimeEnd: null, supplierCode: null },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'code',
      label: '镜种代码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '镜种名称',
    },
    {
      type: 'Select',
      field: 'supplierCode',
      label: '供应商',
      componentProps() {
        return {
          options: state.suppliers,
          valueField: 'code',
          renderLabel: (option: BasicData.SupplierDto) => `${option.code}(${option.name})`,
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
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '创建时间',
    },
  ],
});
const lensFormRef = ref();
const importFormRef = ref();
const importLensPriceFormRef = ref();
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    LensApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
/** 加载基础数据,字典等 */
const init = async () => {
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
};
const add = () => {
  lensFormRef.value.openDialog();
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个镜种!');
      return;
    }
    lensFormRef.value.openDialog(ids[0]);
  });
};
const bulkUpdateEndProduct = () => {
  action(undefined, (ids: Array<number>) => {
    LensApi.bulkUpdateEndProduct(ids).then(() => {
      window.$message?.success('批量更新成品产品成功');
      //query();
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
      window.$message?.error('请选择镜种!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  await LensApi.export(form.value);
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
const exportLensPriceExcel = async () => {
  await LensApi.exportLensPrice(form.value);
};
const importLensPriceExcel = async () => {
  importLensPriceFormRef.value.openDialog();
};
const hasPermission = computed(() => {
  // if ((authStore.userInfo.roleIds?.indexOf(1) ?? -1) != -1 || (authStore.userInfo.roleNames?.indexOf('香港财务部') ?? -1) != -1) {
  //   return true;
  // }
  return false;
});
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Lens.System_Lens_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Lens.System_Lens_Modify" split @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Lens.System_Lens_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportLensPriceExcel" :licenses="license.Lens.System_Lens_ExportLensPrice">导出镜种采购价格列表</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importLensPriceExcel" :licenses="license.Lens.System_Lens_ImportLensPrice">导入镜种采购价格列表</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" @click="bulkUpdateEndProduct" :licenses="license.Lens.System_Lens_BulkUpdateEndProduct">批量更新成品产品</q-button>
      </template>
    </q-table>
    <lens-form ref="lensFormRef" @refresh="refresh"></lens-form>
    <import-form ref="importFormRef" title="镜种导入" :export="LensApi.exportTemplate" :import="LensApi.import" @refresh="refresh"></import-form>
    <import-form ref="importLensPriceFormRef" title="镜种采购价格导入" :export="LensApi.exportLensPriceTemplate" :import="LensApi.importLensPrice" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
