<script lang="tsx" setup>
import { license } from '@/constants/license';
import SpuApi from '@/api/spu';
import { useRouterPush } from '@/hooks/common/router';
import { ActionEnum, AttributeScopeEnum } from '@/enums';
import { $t } from '@/locales';
import { useAttributeStore } from '@/store/modules';
import SupplierApi from '@/api/supplier';
import { Columns } from '@/components/table/types';
import { exportXlsx } from '@/utils/xlsx';
import { useEventBus } from '@/utils/event-bus';
defineOptions({ name: 'Spu' });
useEventBus('spu-change', () => refresh());
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const { routerPush } = useRouterPush();
const attributeStore = useAttributeStore();
const initData = () => {
  let data = {
    suppliers: [] as Array<BasicData.SupplierResponse>,
  };
  return data;
};
const state = reactive(initData());
const getColumns = () => {
  let columns: Columns<BasicData.SpuResponse> = [];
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
      key: 'isEnable',
      title: '是否禁用',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      exportRender: row => {
        row.disabled ? '是' : '否';
      },
      render: row => {
        return <QSwitch value={row.disabled} disabled />;
      },
    },
    {
      key: 'group',
      title: '组别',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return !row.group ? null : $t(`SpuGroupEnum.${row.group}`);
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
      key: 'code',
      title: '代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => detail(row.id)}>
            {row.code}
          </QButton>
        );
      },
    },
    {
      key: 'name',
      title: '名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'description',
      title: '描述',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.description;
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
    },
    {
      key: 'companyName',
      title: '使用公司',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render(row) {
        return row.companies?.map(x => x.name)?.join(',');
      },
    }
  );
  attributeStore.attributes
    .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == props.productType)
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
      key: 'createdByName',
      title: () => $t('Common.CreatedByName'),
      width: 100,
      align: 'center',
    },
    {
      key: 'createdOn',
      title: () => $t('Common.CreatedOn'),
      width: 160,
      align: 'center',
    },
    {
      key: 'updatedByName',
      title: () => $t('Common.UpdatedByName'),
      width: 100,
      align: 'center',
    },
    {
      key: 'updatedOn',
      title: () => $t('Common.UpdatedOn'),
      width: 160,
      align: 'center',
    }
  );
  return columns;
};
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.SpuResponse, BasicData.SpuRequest>({
  api: SpuApi.query,
  rowKey: row => row.id ?? 0,
  immediate: false,
  tableColumns: getColumns(),
  form: {
    uniqueValues: [],
    productType: props.productType,
    supplierId: null,
    code: null,
    name: null,
    attributes: null,
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'code',
      label: '代码',
    },
    {
      type: 'Text',
      field: 'name',
      label: '名称',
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
          renderLabel: (option: BasicData.SupplierResponse) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Attribute',
      field: 'attributes',
      label: '属性',
      componentProps() {
        return {
          attributes: attributeStore.attributes.filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == props.productType),
        };
      },
    },
    // {
    //   type: 'Text',
    //   field: 'createdByName',
    //   label: '创建人',
    // },
    // {
    //   type: 'DatePicker',
    //   field: ['createdOnStart', 'createdOnEnd'],
    //   label: '创建时间',
    // },
  ],
});
const importFormRef = ref();
const enable = (id?: number) => {
  action(id, (ids: Array<number>) => {
    SpuApi.enable(ids).then(() => {
      window.$message?.success('启用成功');
      refresh();
    });
  });
};
const disable = (id?: number) => {
  action(id, (ids: Array<number>) => {
    SpuApi.disable(ids).then(() => {
      window.$message?.success('禁用成功');
      refresh();
    });
  });
};
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    SpuApi.remove(ids).then(() => {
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
  routerPush({ name: 'basic-data_spu-detail', query: { title: '添加产品', productType: form.value.productType, action: ActionEnum.ADD } });
};
const detail = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个产品!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'basic-data_spu-detail', query: { title: '产品详情' + (row?.code ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择产品!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportExcel = async () => {
  exportXlsx({ fileName: '产品列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
onMounted(async () => {
  await init();
  await refresh();
});
// const categoryChange = async (val?: number) => {
//   tableColumns.value = getColumns(val);
//   await refresh();
// };
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Spu.System_Spu_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Spu.System_Spu_Modify" split @click="detail()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="enable()">
          <template #trigger>
            <q-button type="success" icon="fluent:play-28-filled" :licenses="license.Spu.System_Spu_Modify">{{ $t('common.enable') }}</q-button>
          </template>
          {{ $t('common.confirmEnable') }}
        </n-popconfirm>
        <n-popconfirm @positive-click="disable()">
          <template #trigger>
            <q-button type="info" icon="fluent:prohibited-28-filled" :licenses="license.Spu.System_Spu_Modify">{{ $t('common.disable') }}</q-button>
          </template>
          {{ $t('common.confirmDisable') }}
        </n-popconfirm>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Spu.System_Spu_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
      </template>
    </q-table>
    <import-form
      ref="importFormRef"
      title="产品导入"
      :export="() => SpuApi.exportTemplate(props.productType)"
      :import="file => SpuApi.import(props.productType, file)"
      @refresh="refresh"
    ></import-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
