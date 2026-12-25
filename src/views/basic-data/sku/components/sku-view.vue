<script lang="tsx" setup>
import { license } from '@/constants/license';
import SkuApi from '@/api/sku';
import { useRouterPush } from '@/hooks/common/router';
import { ActionEnum, EntityTypeEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useAttributeStore, useSpecAttributeStore } from '@/store/modules';
import SupplierApi from '@/api/supplier';
import { Columns } from '@/components/table/types';
import { exportXlsx } from '@/utils/xlsx';
import SpuApi from '@/api/spu';
import { useEventBus } from '@/utils/event-bus';
import { formatDateTime } from '@/utils/date';
import { getSpecAttributeValue } from '@/utils/spec-attributes';
defineOptions({ name: 'Sku' });
useEventBus('sku-change', () => refresh());
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const { routerPush } = useRouterPush();
const attributeStore = useAttributeStore();
const specAttributeStore = useSpecAttributeStore();
const initData = () => {
  let data = {
    suppliers: [] as Array<BasicData.SupplierDto>,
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
      key: 'isDisabled',
      title: '是否停订',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      exportRender: row => {
        return row.isDisabled ? '是' : '否';
      },
      render: row => {
        return <QSwitch value={row.isDisabled} disabled />;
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
    {
      key: 'brandCode',
      title: '品牌代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.brandCode;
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
      fixed: 'left',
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
      fixed: 'left',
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
      title: '币种',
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
  specAttributeStore.specAttributes
    .filter(x => x.productType == props.productType)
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
        render: row => getSpecAttributeValue(row.specAttributes, item.code),
      });
    });
  attributeStore.attributes
    .filter(x => x.entityType == EntityTypeEnum.Sku && x.productType == props.productType)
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
  api: SkuApi.query,
  rowKey: row => row.id ?? 0,
  immediate: false,
  tableColumns: getColumns(),
  form: {
    uniqueKeys: [],
    productType: props.productType,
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
      type: 'SpecAttribute',
      field: 'specAttributes',
      label: '规格属性',
      componentProps() {
        return {
          attributes: specAttributeStore.specAttributes.filter(x => x.productType == props.productType),
        };
      },
    },
    {
      type: 'Attribute',
      field: 'attributes',
      label: '属性',
      componentProps() {
        return {
          attributes: attributeStore.attributes.filter(x => x.entityType == EntityTypeEnum.Sku && x.productType == props.productType),
        };
      },
    },
  ],
});
const importFormRef = ref();
const enable = (id?: number) => {
  action(id, (ids: Array<number>) => {
    SkuApi.enable(ids).then(() => {
      window.$message?.success('恢复订购成功');
      refresh();
    });
  });
};
const disable = (id?: number) => {
  action(id, (ids: Array<number>) => {
    SkuApi.disable(ids).then(() => {
      window.$message?.success('停订成功');
      refresh();
    });
  });
};
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    SkuApi.remove(ids).then(() => {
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
  routerPush({ name: 'basic-data_sku-detail', query: { title: '添加Sku', productType: form.value.productType, action: ActionEnum.ADD } });
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个Sku!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'basic-data_sku-detail', query: { title: 'Sku项详情' + (row?.id ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueKeys as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择Sku!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: 'Sku列表', columns: tableColumns.value, data: data.value, uniqueKeys: form.value.uniqueKeys, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
onMounted(async () => {
  await init();
  await refresh();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueKeys" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Sku.System_Sku_Add" @click="add" v-if="productType == ProductTypeEnum.SemiProduct">
          {{ $t('common.add') }}
        </q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Sku.System_Sku_Modify" split @click="edit()" v-if="productType != ProductTypeEnum.Accessory">
          {{ $t('common.modify') }}
        </q-button>
        <n-popconfirm @positive-click="enable()" v-if="productType == ProductTypeEnum.SemiProduct">
          <template #trigger>
            <q-button type="success" icon="fluent:play-28-filled" :licenses="license.Sku.System_Sku_Modify">恢复订购</q-button>
          </template>
          确认恢复订购吗?
        </n-popconfirm>
        <n-popconfirm @positive-click="disable()" v-if="productType == ProductTypeEnum.SemiProduct">
          <template #trigger>
            <q-button type="info" icon="fluent:prohibited-28-filled" :licenses="license.Sku.System_Sku_Modify">停订</q-button>
          </template>
          确认停订吗?
        </n-popconfirm>
        <n-popconfirm @positive-click="remove()" v-if="productType == ProductTypeEnum.SemiProduct">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Sku.System_Sku_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel" v-if="productType != ProductTypeEnum.Accessory">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <import-form ref="importFormRef" title="Sku导入" :export="() => SkuApi.exportTemplate(props.productType)" :import="file => SkuApi.import(props.productType, file)" @refresh="refresh"></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
