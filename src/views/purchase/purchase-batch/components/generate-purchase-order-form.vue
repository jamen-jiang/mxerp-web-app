<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import CompanyApi from '@/api/company';
import PositionApi from '@/api/position';
import PurchaseBatchApi from '@/api/purchase-batch';
import { license } from '@/constants/license';
import { AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useAttributeStore } from '@/store/modules';
import { DataTableCreateSummary, FormInst, FormRules, NInputNumber } from 'naive-ui';
defineOptions({ name: 'GeneratePurchaseOrderForm' });
const attributeStore = useAttributeStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    form: { items: [] } as Purchase.GeneratePurchaseOrderFromBatchs,
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 800,
    },
    productType: undefined as string | undefined,
    purchaseBatchs: [] as Array<Purchase.PurchaseBatchDto>,
    companies: [] as Array<BasicData.CompanyDto>,
    companyContacts: [] as Array<BasicData.CompanyContactDto> | undefined,
    positions: [] as Array<BasicData.PositionDto>,
    key: undefined as number | undefined,
    view: 'matrix',
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Purchase.PurchaseOrderItemDto, Base.PagedResultRequestDto>({
  rowKey: row => `${row.skuId}|${row.warehouseId}`,
  tableColumns: [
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
      key: 'qty',
      title: '数量',
      width: 120,
      align: 'center',
      render(row, index) {
        return (
          <NInputNumber value={row.qty} showButton={false} precision={state.productType == ProductTypeEnum.Accessory ? 2 : 0} onUpdateValue={v => (currentSkuInfos.value[index].qty = v)}>
            {{
              suffix: () => row.unit,
            }}
          </NInputNumber>
        );
      },
    },
    {
      key: 'price',
      title: '单价',
      width: 100,
      align: 'center',
      render(row, index) {
        return <NInputNumber value={row.price} showButton={false} precision={2} onUpdateValue={v => (currentSkuInfos.value[index].price = v)}></NInputNumber>;
      },
    },
    {
      key: 'taxRate',
      title: '税率',
      width: 100,
      align: 'center',
      render(row, index) {
        return <NInputNumber value={row.taxRate} showButton={false} precision={2} onUpdateValue={v => (currentSkuInfos.value[index].taxRate = v)}></NInputNumber>;
      },
    },
    {
      key: 'discount',
      title: '打折',
      width: 100,
      align: 'center',
      render(row, index) {
        return <NInputNumber value={row.discount} showButton={false} precision={2} max={1} onUpdateValue={v => (currentSkuInfos.value[index].discount = v)}></NInputNumber>;
      },
    },
    {
      key: 'warheouseCode',
      title: '仓库',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCode,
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
          .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.productType)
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
          .filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.productType)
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
const summaryColumns: DataTableCreateSummary<Base.SkuInfoDto> = (pageData: Array<Base.SkuInfoDto>) => {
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
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  companyId: [{ type: 'number', required: true, message: '请选择公司', trigger: 'change' }],
  positionId: [{ type: 'number', required: true, message: '请选择仓位', trigger: 'change' }],
  deliveryer: [{ type: 'string', required: true, message: '请选择收货人', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (productType: string, ids: Array<number>) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '生成采购单';
  state.productType = productType;
  state.view = state.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
  for (let id of ids) {
    await PurchaseBatchApi.detail(id).then(res => {
      let item: Purchase.GeneratePurchaseOrderFromBatch = { purchaseBatchId: res.data.id, skuInfos: JSON.parse(JSON.stringify(res.data.skuInfos)) };
      item.skuInfos?.forEach(skuInfo => {
        skuInfo.qty = (skuInfo.qty ?? 0) - (skuInfo.purchaseQty ?? 0);
        //skuInfo.price = skuInfo.finalPurchasePrice;
        //skuInfo.taxRate = skuInfo.finalTaxRate;
      });
      state.form.items.push(item);
      state.purchaseBatchs.push(res.data);
      if (!state.key) {
        state.key = res.data.id ?? undefined;
      }
    });
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  await PositionApi.getBasicPositions().then(res => {
    state.positions = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      PurchaseBatchApi.generatePurchaseOrder(state.form).then(() => {
        window.$message?.success('生成采购单成功!');
        emits('refresh');
        closeDialog();
      });
    }
  });
};
const currentSkuInfos = computed({
  get: () => {
    let skuInfos = state.form.items.find(x => x.purchaseBatchId == state.key)?.skuInfos;
    return skuInfos ?? [];
  },
  set: newValue => {
    state.form.items.forEach(item => {
      if (item.purchaseBatchId == state.key) {
        item.skuInfos = newValue ?? [];
      }
    });
  },
});
const currentPurchaseBatch = computed(() => {
  let purchaseBatch = state.purchaseBatchs.find(x => x.id == state.key);
  return purchaseBatch ?? ({} as Purchase.PurchaseBatchDto);
});
watch(
  () => currentSkuInfos,
  newValue => {
    let skuInfos = newValue.value;
    skuInfos.forEach(skuInfo => {
      let otherSkuInfo = state.form.items
        .find(x => x.purchaseBatchId == state.key)
        ?.skuInfos?.find(
          x =>
            (x.spuId != skuInfo.spuId || x.warehouseId != skuInfo.warehouseId) &&
            ((state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId)
        );
      let currentSkuInfo = currentPurchaseBatch.value.skuInfos.find(
        x => (state.productType != ProductTypeEnum.Accessory && JSON.stringify(x.specAttributes) == JSON.stringify(skuInfo.specAttributes)) || x.skuId == skuInfo.skuId
      );
      let residueQty = currentSkuInfo?.qty ?? 0;
      var enterQty = residueQty - (skuInfo.qty ?? 0);
      if (enterQty < 0) {
        skuInfo.qty = residueQty;
      }
      if (otherSkuInfo) {
        otherSkuInfo.qty = residueQty - (skuInfo.qty ?? 0);
      }
      skuInfo.otherAttributes = currentSkuInfo?.otherAttributes;
    });
  },
  { deep: true }
);
const getTab = (id: number) => {
  var item = state.purchaseBatchs.find(x => x.id == id);
  return `${item?.number}`;
};
const companyChange = (val?: number) => {
  var company = state.companies.find(x => x.id == val);
  state.companyContacts = company?.companyContacts;
  if (state.companyContacts && state.companyContacts.length >= 1) {
    companyContactChange(state.companyContacts[0].name);
  }
};
const companyContactChange = (val?: string | null) => {
  var companyContact = state.companyContacts?.find(x => x.name == val);
  state.form.deliveryer = val;
  state.form.deliveryerTelephone = companyContact?.telephone;
  state.form.deliveryArea = companyContact?.area;
  state.form.deliveryAddress = companyContact?.address;
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseBatch.System_PurchaseBatch_GeneratePurchaseOrder">生成</q-button>
        </template>
        是否生成?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="state.productType != ProductTypeEnum.Accessory ? 12 : 18">
          <n-form-item label="公司" path="companyId">
            <q-select :options="state.companies" v-model:value="state.form.companyId" label-field="name" value-field="id" @update:value="companyChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货时间" path="deliveryOn">
            <q-single-date-picker v-model:date="state.form.deliveryOn" placeholder="请输入收货时间" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="state.productType != ProductTypeEnum.Accessory">
          <n-form-item label="仓位" path="positionId">
            <q-select :options="state.positions" v-model:value="state.form.positionId" label-field="name" value-field="id" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人" path="deliveryer">
            <q-select :options="state.companyContacts" v-model:value="state.form.deliveryer" label-field="name" value-field="name" @update:value="companyContactChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人电话号码">
            <n-input v-model:value="state.form.deliveryerTelephone" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人地区">
            <n-input v-model:value="state.form.deliveryArea" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人地址">
            <n-input v-model:value="state.form.deliveryAddress" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注">
            <n-input v-model:value="state.form.remark" placeholder="请输入备注" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-tabs type="card" v-model:value="state.key">
            <n-tab-pane :key="index" :tab="getTab(item.purchaseBatchId ?? 0)" :name="item.purchaseBatchId ?? 0" v-for="(item, index) in state.form.items" display-directive="show">
              <n-tabs type="card" v-model:value="state.view">
                <n-tab-pane tab="二维表" name="matrix" v-if="currentPurchaseBatch.productType != ProductTypeEnum.Accessory" display-directive="show">
                  <q-sku-info-view v-model:sku-infos="currentSkuInfos" :product-type="state.productType" is-edit></q-sku-info-view>
                </n-tab-pane>
                <n-tab-pane tab="列表" name="list" display-directive="show">
                  <q-table :data="currentSkuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600"></q-table>
                </n-tab-pane>
              </n-tabs>
            </n-tab-pane>
          </n-tabs>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>