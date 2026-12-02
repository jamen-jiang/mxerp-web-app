<script lang="tsx" setup>
import { license } from '@/constants/license';
import AttributeApi from '@/api/attribute';
import { useRouterPush } from '@/hooks/common/router';
import { ActionEnum } from '@/enums';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { useEventBus } from '@/utils/event-bus';
defineOptions({ name: 'Attribute' });
useEventBus('attribute-change', () => refresh());
const props = defineProps({
  productType: {
    type: String,
    default: null,
  },
});
const { routerPush } = useRouterPush();
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    attributeScopeDict: enumStore.getItems('AttributeScopeEnum'),
    dataTypeDict: enumStore.getItems('DataTypeEnum'),
    inputTypeDict: enumStore.getItems('InputTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.AttributeResponse, BasicData.AttributeRequest>({
  api: AttributeApi.query,
  rowKey: row => row.id ?? 0,
  immediate: false,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    // {
    //   type: 'expand',
    //   width: 30,
    //   fixed: 'left',
    //   renderExpand: row => {
    //     return h(NDataTable, {
    //       data: row.semiProductLensItems,
    //       rowKey: (row: BasicData.SemiProductLensItemResponse) => row.id ?? 0,
    //       columns: itemColumns.value,
    //     });
    //   },
    // },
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
      key: 'scope',
      title: '范围',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return $t(`AttributeScopeEnum.${row.scope}`);
      },
    },
    {
      key: 'code',
      title: '代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'name',
      title: '名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'inputType',
      title: '输入类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`InputTypeEnum.${row.inputType}`);
      },
    },
    {
      key: 'dataType',
      title: '数据类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`DataTypeEnum.${row.dataType}`);
      },
    },
    {
      key: 'isKey',
      title: '是否关键属性',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isKey} disabled />;
      },
    },
    {
      key: 'isRequired',
      title: '是否必填',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isRequired} disabled />;
      },
    },
    {
      key: 'isFilter',
      title: '是否用于筛选',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isFilter} disabled />;
      },
    },
    {
      key: 'sort',
      title: '排序',
      width: 100,
      align: 'center',
    },
    {
      key: 'remark',
      title: '备注',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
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
    },
  ],
  form: {
    uniqueValues: [],
    productType: props.productType,
    scope: '',
    code: null,
    name: null,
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
    // {
    //   type: 'Select',
    //   field: 'supplierCode',
    //   label: '供应商',
    //   componentProps() {
    //     return {
    //       options: state.suppliers,
    //       labelField: 'code',
    //       valueField: 'code',
    //       renderLabel: (option: BasicData.SupplierResponse) => `${option.code}(${option.name})`,
    //     };
    //   },
    // },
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
// const itemColumns = ref<Columns<BasicData.SemiProductLensItemResponse>>([
//   {
//     key: 'key',
//     title: () => $t('common.index'),
//     align: 'center',
//     width: 50,
//     fixed: 'left',
//     render: (_, index) => {
//       return `${index + 1}`;
//     },
//   },
//   {
//     key: 'diameter',
//     title: '镜大',
//     width: 100,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
//   {
//     key: 'base',
//     title: '面弯',
//     width: 100,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
//   {
//     key: 'add',
//     title: 'Add',
//     width: 100,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
//   {
//     key: 'eyeType',
//     title: 'RL',
//     width: 100,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
//   {
//     key: 'opc',
//     title: 'OPC',
//     width: 150,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
//   {
//     key: 'cThk',
//     title: 'CThk',
//     width: 100,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
//   {
//     key: 'eThk',
//     title: 'EThk',
//     width: 100,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
//   {
//     key: 'sag',
//     title: 'SAG',
//     width: 100,
//     align: 'center',
//     ellipsis: {
//       tooltip: true,
//     },
//   },
// ]);
const importFormRef = ref();
const remove = (id?: number) => {
  action(id, (ids: Array<number>) => {
    AttributeApi.remove(ids).then(() => {
      window.$message?.success('删除成功');
      refresh();
    });
  });
};
/** 加载基础数据,字典等 */
const init = async () => {};
const add = () => {
  routerPush({ name: 'basic-data_attribute-detail', query: { title: '添加属性', productType: form.value.productType, action: ActionEnum.ADD } });
};
const edit = (id?: number) => {
  action(id, (ids: Array<number>) => {
    if (ids.length > 1) {
      window.$message?.error('只能选择一个属性!');
      return;
    }
    const row = data.value?.find(x => x.id == ids[0]);
    routerPush({ name: 'basic-data_attribute-detail', query: { title: '属性详情' + (row?.code ?? ''), id: row?.id, action: ActionEnum.DETAIL } });
  });
};
const action = (id: number | undefined, callBack: Function) => {
  let ids = [] as Array<number>;
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues as Array<number>;
    if (ids.length <= 0) {
      window.$message?.error('请选择属性!');
      return undefined;
    }
  }
  callBack(ids);
};
onMounted(async () => {
  await init();
  await refresh();
});
</script>

<template>
  <q-view>
    <template #tabs>
      <q-tabs v-model:value="form.scope" hasDefault @update:value="refresh">
        <n-tab v-for="item in state.attributeScopeDict" :tab="$t(`AttributeScopeEnum.${item.value}`)" :name="item.value" />
      </q-tabs>
    </template>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.Attribute.System_Attribute_Add" @click="add">{{ $t('common.add') }}</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Attribute.System_Attribute_Modify" split @click="edit()">{{ $t('common.modify') }}</q-button>
        <n-popconfirm @positive-click="remove()">
          <template #trigger>
            <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.Attribute.System_Attribute_Remove">{{ $t('common.delete') }}</q-button>
          </template>
          {{ $t('common.confirmDelete') }}
        </n-popconfirm>
      </template>
    </q-table>
  </q-view>
</template>

<style scoped lang="scss"></style>
