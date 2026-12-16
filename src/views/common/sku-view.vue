<script lang="tsx" setup>
import SkuApi from '@/api/sku';
import SpuApi from '@/api/spu';
import SupplierApi from '@/api/supplier';
import { Columns } from '@/components/table/types';
import { AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useAttributeStore, useDictionaryStore, useEnumStore } from '@/store/modules';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'SkuView' });
const dictionaryStore = useDictionaryStore();
const attributeStore = useAttributeStore();
const enumStore = useEnumStore();
const emits = defineEmits(['choose']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    productType: ProductTypeEnum.EndProduct,
    suppliers: [] as Array<BasicData.SupplierDto>,
    productTypeDict: enumStore.getItems('ProductTypeEnum'),
    eyeTypeDict: enumStore.getItems('EyeTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: state.productType, uniqueValues: [], code: null },
  isLoad: false,
});
const getColumns = () => {
  let columns: Columns<BasicData.SkuDto> = [];
  columns.push(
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
      key: 'supplierCode',
      title: '供应商代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.supplierCode;
      },
    },
    // {
    //   key: 'brandCode',
    //   title: '品牌代码',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   fixed: 'left',
    //   render: row => {
    //     return row.brandCode;
    //   },
    // },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'spuDescription',
      title: '产品描述',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.spuDescription;
      },
    },
    {
      key: 'opc',
      title: 'OPC',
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
        return row.purchasePrice;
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
      render: row => {
        return row.currencyCode;
      },
    },
    {
      key: 'unitCode',
      title: '单位',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.unitCode;
      },
    },
    {
      key: 'taxRateCode',
      title: '税率',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.taxRateCode;
      },
    },
    {
      key: 'moq',
      title: '起订量',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.moq;
      },
    }
  );
  attributeStore.attributes
    .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.productType)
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
          const value = row.spuAttributes ? row.spuAttributes[item.code!] : null;
          if (value && value instanceof Array) {
            return value.join(',');
          }
          return value;
        },
      });
    });
  attributeStore.attributes
    .filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.productType)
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
    }
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.SkuDto, BasicData.SkuRequest>({
  api: SkuApi.getBasicSkus,
  immediate: false,
  rowKey: row => row.id ?? 0,
  tableColumns: getColumns(),
  form: {
    uniqueValues: [],
    productType: ProductTypeEnum.EndProduct,
    spuId: null,
    opc: null,
    supplierId: null,
    specAttributes: null,
  },
  searchColumns: () => [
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
      type: 'Text',
      field: 'opc',
      label: 'OPC',
    },
    {
      type: 'Select',
      field: 'supplierId',
      label: '供应商',
      componentProps() {
        return {
          options: state.suppliers,
          valueField: 'id',
          labelField: 'code',
          renderLabel: (option: BasicData.SupplierDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Attribute',
      field: 'specAttributes',
      label: '属性',
      componentProps() {
        return {
          attributes: attributeStore.attributes.filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.productType),
        };
      },
    },
  ],
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = 'Sku选择';
  state.productType = productType;
  form.value.productType = productType;
  tableColumns.value = getColumns();
  await init();
  await refresh();
  spuProps.updateForm({ productType: state.productType });
  spuProps.start();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
};
// const handleShowPrivileges = (row: RoleDto) => {
//   //const params: Param = { master: MasterEnum.Role, id: row.id, isView: true };
//   //useStore.window.windowSingleAdd('查看权限（' + row.name + '）', 'Privilege', '', params, undefined, 300, 600);
// };
const save = () => {
  if (form.value.uniqueValues.length <= 0) {
    window.$message?.error('请选择Sku!');
    return;
  }
  if (form.value.uniqueValues.length > 1) {
    window.$message?.error('只能选择一个Sku!');
    return;
  }
  const row = data.value?.find(x => x.id == form.value.uniqueValues[0]);
  emits('choose', row);
  closeDialog();
};

// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false">
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">确定</q-button>
    </template>
    <q-table
      q-table
      :row-key="rowKey"
      :data="data"
      :columns="tableColumns"
      :pagination="pagination"
      v-model:checked-row-keys="form.uniqueValues"
      :search-form-props="searchFormProps"
      height="100%"
    ></q-table>
  </q-modal>
</template>

<style scoped lang="scss"></style>