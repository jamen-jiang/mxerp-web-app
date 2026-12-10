<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import { useRoute } from 'vue-router';
import type { DataTableCreateSummary } from 'naive-ui';
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import { ActionEnum, AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { useDictionaryStore, useTabStore, useEnumStore, useAttributeStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
defineOptions({ name: 'LeaveStockBatchDetail' });
const route = useRoute();
const tabStore = useTabStore();
const dictionaryStore = useDictionaryStore();
const attributeStore = useAttributeStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { productType: route.query.productType as ProductTypeEnum, skuInfos: [] } as Warehouse.LeaveStockBatchDto,
    id: route.query.id as unknown as number,
    action: route.query.action as ActionEnum,
    relationTypeDict: enumStore.getItems('BusinessOrderTypeEnum'),
    view: route.query.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix',
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.LeaveStockBatchItemDto, Base.PagedResultRequestDto>({
  rowKey: row => `${row.skuId}|${row.warehouseId}`,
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
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
      render: row => row.qty,
    },
    {
      key: 'unit',
      title: '单位',
      width: 50,
      align: 'center',
      render: row => row.unit,
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 100,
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
      key: 'spuAttributes',
      title: '产品属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        attributeStore.attributes
          .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.form.productType)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .forEach(item => {
            let value = row.spuAttributes ? (row.spuAttributes[item.code!] ?? '') : '';
            if (Array.isArray(value)) {
              value = value.join(',');
            }
            content.push(`${item.name}: ${value}`);
          });
        return content.join('  ');
      },
    },
    {
      key: 'specAttributes',
      title: 'Sku属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        attributeStore.attributes
          .filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.form.productType)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .forEach(item => {
            let value = row.specAttributes ? (getSpecAttributeValue(row.specAttributes, item.code) ?? '') : '';
            if (Array.isArray(value)) {
              value = value.join(',');
            }
            content.push(`${item.name}: ${value}`);
          });
        return content.join('  ');
      },
    },
    {
      key: 'otherAttributes',
      title: '其他属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        if (row.otherAttributes) {
          Object.entries(row.otherAttributes).forEach(([key, value]) => {
            let v = value;
            if (Array.isArray(value)) {
              v = value.join(',');
            }
            content.push(`${key}: ${v}`);
          });
        }
        return content.join('  ');
      },
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Warehouse.LeaveStockBatchItemDto> = (pageData: Array<Warehouse.LeaveStockBatchItemDto>) => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
  };
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await LeaveStockBatchApi.detail(state.id).then(res => {
    state.form = res.data;
    state.view = state.form.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
onMounted(async () => {
  await detail();
});
</script>

<template>
  <q-view is-scroll :audit-logs="state.form.auditLogs">
    <n-form ref="ruleFormRef" :model="state.form" disabled>
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="出库批次号" path="number">
            <n-input v-model:value="state.form.number" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="关联类型" path="relationType">
            <n-input :value="state.form.relationType ? $t(`BusinessOrderTypeEnum.${state.form.relationType}`) : state.form.relationType" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="关联号" path="relationNumber">
            <n-input v-model:value="state.form.relationNumber" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态" path="status">
            <n-input :value="$t(`LeaveStockBatchStatusEnum.${state.form.status}`)" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建人">
            <n-input disabled :value="state.form.creator" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建时间">
            <n-input disabled :value="state.form.creationTime?.toString()" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-tabs type="card" v-model:value="state.view">
            <n-tab-pane tab="二维表" name="matrix" v-if="state.form.productType != ProductTypeEnum.Accessory" display-directive="show">
              <q-sku-info-view :product-type="state.form.productType" v-model:sku-infos="state.form.skuInfos"></q-sku-info-view>
            </n-tab-pane>
            <n-tab-pane tab="列表" name="list" display-directive="show">
              <q-table :data="state.form.skuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600"></q-table>
            </n-tab-pane>
          </n-tabs>
        </n-gi>
      </n-grid>
    </n-form>
  </q-view>
</template>

<style scoped lang="scss"></style>