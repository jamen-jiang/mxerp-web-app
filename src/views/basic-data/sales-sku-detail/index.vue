<script lang="tsx" setup>
import { ActionEnum, AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules } from 'naive-ui';
import { useAttributeStore, useTabStore } from '@/store/modules';
import SalesSpuApi from '@/api/sales-spu';
import { $t } from '@/locales';
import SalesSkuApi from '@/api/sales-sku';
import { emitter } from '@/utils/event-bus';
import { emptySpecAttributes, normalizeSpecAttributes } from '@/utils/spec-attributes';
defineOptions({ name: 'SalesSkuDetail' });
const attributeStore = useAttributeStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: { productType: route.query.productType, specAttributes: emptySpecAttributes() } as BasicData.SalesSkuDto,
    id: route.query.id as unknown as number | undefined,
    attributes: attributeStore.attributes,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const salesSpuProps = useSelect<BasicData.SalesSpuDto, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: state.form.productType ?? '', uniqueKeys: [], customerGroupId: null, code: null },
  updateValue: (val?: number | null) => {
    const salesSpu = salesSpuProps.options.value.find(x => x.id == val);
    state.form.salesSpuCode = salesSpu?.code;
    state.form.salesSpuName = salesSpu?.name;
    state.form.customerGroupId = salesSpu?.customerGroupId;
    state.form.customerGroupCode = salesSpu?.customerGroupCode;
    state.form.customerGroupName = salesSpu?.customerGroupName;
  },
  isLoad: false,
});
const ruleFormRef = ref<FormInst>();
const otherAttributeFormRef = ref();
const isEndProduct = computed(() => state.form.productType === ProductTypeEnum.EndProduct);
const isSemiProduct = computed(() => state.form.productType === ProductTypeEnum.SemiProduct);
const specAttributes = computed(() => {
  if (!state.form.specAttributes) {
    state.form.specAttributes = emptySpecAttributes();
  }
  return state.form.specAttributes;
});
const rules = reactive<FormRules>({
  salesSpuId: [{ type: 'number', required: true, message: '请选择销售产品', trigger: 'change' }],
});
/** 加载基础数据,字典等 */
const init = async () => {};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await SalesSkuApi.detail(state.id).then(res => {
    state.form = res.data;
    if (!state.form.specAttributes) {
      state.form.specAttributes = emptySpecAttributes();
    }
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await otherAttributeFormRef.value.validate();
      state.form.specAttributes = normalizeSpecAttributes(state.form.specAttributes);
      if (!state.form.id) {
        await SalesSkuApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await SalesSkuApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
        });
      }
      emitter.emit('sales-sku-change');
    }
  });
};
const renderSalesSpuLabel = (option: BasicData.SalesSpuDto) => {
  return `${option.code}(${option.customerGroupCode})`;
};
onMounted(async () => {
  await detail();
  await init();
  if (state.form.salesSpuId) {
    salesSpuProps.updateForm({ productType: state.form.productType ?? '', uniqueKeys: [state.form.salesSpuId] });
  }
  salesSpuProps.start();
});
</script>

<template>
  <q-view isScroll>
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action !== ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.SalesSku.System_SalesSku_Add, license.SalesSku.System_SalesSku_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.SalesSku.System_SalesSku_Modify" @click="edit" v-if="state.action === ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action === ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="12">
          <n-form-item label="销售产品" path="salesSpuId">
            <q-select
              :disabled="state.form.id ? true : false"
              :options="salesSpuProps.options.value"
              v-model:value="state.form.salesSpuId"
              value-field="id"
              label-field="code"
              @scroll="salesSpuProps.scroll"
              @search="salesSpuProps.search"
              @update-value="salesSpuProps.updateValue"
              :render-label="(option: BasicData.SalesSpuDto) => `${option.code}(${option.customerGroupCode})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="OPC" path="opc">
            <n-input v-model:value="state.form.opc" placeholder="请输入OPC" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="isEndProduct">
          <n-form-item label="SPH">
            <n-input-number :disabled="!!state.form.id" v-model:value="specAttributes.sph" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="isEndProduct">
          <n-form-item label="CYL">
            <n-input-number :disabled="!!state.form.id" v-model:value="specAttributes.cyl" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="isSemiProduct">
          <n-form-item label="眼别">
            <n-select
              :disabled="!!state.form.id"
              v-model:value="specAttributes.eyeType"
              :options="[
                { label: 'R', value: 'R' },
                { label: 'L', value: 'L' },
                { label: 'RL', value: 'RL' },
              ]"
              clearable
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="isSemiProduct">
          <n-form-item label="直径">
            <n-input-number :disabled="!!state.form.id" v-model:value="specAttributes.diameter" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="isSemiProduct">
          <n-form-item label="基弧">
            <n-input-number :disabled="!!state.form.id" v-model:value="specAttributes.base" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="isSemiProduct">
          <n-form-item label="加光">
            <n-input-number :disabled="!!state.form.id" v-model:value="specAttributes.add" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <q-attribute-form
      ref="otherAttributeFormRef"
      :attributes="state.attributes.filter(x => x.scope === AttributeScopeEnum.SalesSku && !x.isKey && x.productType === state.form.productType)"
      v-model:value="state.form.otherAttributes"
      :disabled="state.action === ActionEnum.DETAIL"
    ></q-attribute-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
