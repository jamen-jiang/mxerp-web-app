<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import { FormInst, FormRules } from 'naive-ui';
import WarehouseApi from '@/api/warehouse';
import { ActionEnum, AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import SkuView from '@/views/common/sku-view.vue';
import { useAttributeStore } from '@/store/modules';
defineOptions({ name: 'SalesLensDetailDetailForm' });
const attributeStore = useAttributeStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as Purchase.PurchaseOrderItemDto,
    modal: {
      title: '',
      show: false,
      width: 800,
    },
    action: ActionEnum.ADD,
    attributes: attributeStore.attributes,
    warehouses: [] as Array<BasicData.WarehouseDto>,
    productType: undefined as ProductTypeEnum | undefined | null,
  };
  return data;
};
const state = reactive(initData());
const skuViewRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  skuId: [{ type: 'number', required: true, message: '请选择Sku', trigger: 'change' }],
  warehouseId: [{ type: 'number', required: true, message: '请选择仓库', trigger: 'change' }],
  qty: [{ type: 'number', required: true, message: '请输入数量', trigger: 'blur' }],
});
const spuAttributes = computed(() => {
  let content: Array<string> = [];
  attributeStore.attributes
    .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.productType)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      let value = state.form.spuAttributes ? (state.form.spuAttributes[item.code!] ?? '') : '';
      if (Array.isArray(value)) {
        value = value.join(',');
      }
      content.push(`${item.name}: ${value}`);
    });
  return content.join('\n');
});
const specAttributes = computed(() => {
  let content: Array<string> = [];
  attributeStore.attributes
    .filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.productType)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      let value = state.form.specAttributes ? (getSpecAttributeValue(state.form.specAttributes, item.code) ?? '') : '';
      if (Array.isArray(value)) {
        value = value.join(',');
      }
      content.push(`${item.name}: ${value}`);
    });
  return content.join('\n');
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum, model?: Purchase.PurchaseOrderItemDto) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.productType = productType;
  if (model) {
    state.modal.title = '修改';
    state.form = model;
    state.action = ActionEnum.EDIT;
  } else {
    state.modal.title = '添加';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      if (!state.form.skuId) {
        window.$message?.error('请选择Sku!');
        return;
      }
      emits('save', state.form);
    }
  });
};
const showSkus = () => {
  skuViewRef.value.openDialog(state.productType);
};
const choose = (sku: BasicData.SkuDto) => {
  state.form.skuId = sku.id;
  state.form.spuId = sku.spuId;
  state.form.spuCode = sku.spuCode;
  state.form.spuName = sku.spuName;
  state.form.supplierId = sku.supplierId;
  state.form.supplierCode = sku.supplierCode;
  state.form.supplierName = sku.supplierName;
  state.form.unit = sku.unitCode;
  state.form.spuAttributes = sku.spuAttributes;
  state.form.specAttributes = sku.specAttributes;
};
const warehouseChange = (val?: number | null) => {
  const warehouse = state.warehouses.find(x => x.id == val);
  state.form.warehouseCode = warehouse?.code;
  state.form.warehouseName = warehouse?.name;
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <!-- <q-button type="primary" icon="fluent-apps-list-32-regular" @click="showSkus" :disabled="state.action == ActionEnum.EDIT">选择Sku</q-button> -->
      <q-button type="success" icon="fluent-save-28-regular" @click="save">保存</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="产品代码" path="spuCode">
            <n-input v-model:value="state.form.spuCode" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="产品名称">
            <n-input v-model:value="state.form.spuName" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="供应商代码">
            <n-input v-model:value="state.form.supplierCode" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="仓库" path="warehouseId">
            <q-select
              :options="state.warehouses"
              v-model:value="state.form.warehouseId"
              label-field="code"
              value-field="id"
              disabled
              :render-label="(option: BasicData.WarehouseDto) => `${option.code}(${option.name})`"
              @update:value="warehouseChange"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="数量" path="qty">
            <n-input-number v-model:value="state.form.qty" :precision="state.productType == ProductTypeEnum.Accessory ? 2 : 0" placeholder="请输入数量" disabled>
              <template #suffix>
                {{ state.form.unit }}
              </template>
            </n-input-number>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="单价">
            <n-input-number v-model:value="state.form.price" :precision="2" :step="0.1" placeholder="请输入单价">
              <!-- <template #suffix>
                {{ state.form.productCurrencyCode }}
              </template> -->
            </n-input-number>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="税率">
            <n-input-number v-model:value="state.form.taxRate" :precision="2" :step="0.1" max="1" placeholder="请输入税率" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="打折">
            <n-input-number v-model:value="state.form.discount" :precision="2" :step="0.1" max="1" placeholder="请输入打折" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="6">
          <n-form-item label="金额">
            <n-input-number v-model:value="state.form.money" disabled />
          </n-form-item>
        </n-gi> -->
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="产品属性">
            <n-input :value="spuAttributes" type="textarea" autosize disabled placeholder=""></n-input>
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="Sku属性">
            <n-input :value="specAttributes" type="textarea" autosize disabled placeholder=""></n-input>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <sku-view ref="skuViewRef" @choose="choose"></sku-view>
  </q-modal>
</template>

<style scoped lang="scss"></style>