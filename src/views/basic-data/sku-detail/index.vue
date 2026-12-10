<script lang="tsx" setup>
import { ActionEnum, AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules } from 'naive-ui';
import { useAttributeStore, useTabStore } from '@/store/modules';
import SpuApi from '@/api/spu';
import { $t } from '@/locales';
import CurrencyApi from '@/api/currency';
import UnitApi from '@/api/unit';
import TaxRateApi from '@/api/tax-rate';
import BrandApi from '@/api/brand';
import SkuApi from '@/api/sku';
import { emitter } from '@/utils/event-bus';
import { emptySpecAttributes, normalizeSpecAttributes } from '@/utils/spec-attributes';
defineOptions({ name: 'SkuDetail' });
const attributeStore = useAttributeStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: { productType: route.query.productType, specAttributes: emptySpecAttributes() } as BasicData.SkuDto,
    id: route.query.id as unknown as number | undefined,
    attributes: attributeStore.attributes,
    currencies: [] as Array<BasicData.CurrencyDto>,
    units: [] as Array<BasicData.UnitDto>,
    taxRates: [] as Array<BasicData.TaxRateDto>,
    brands: [] as Array<BasicData.BrandDto>,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: state.form.productType ?? '', uniqueValues: [], code: null },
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
  spuId: [{ type: 'number', required: true, message: '请选择产品', trigger: 'change' }],
  //brandId: [{ type: 'number', required: true, message: '请选择品牌', trigger: 'change' }],
  code: [
    { required: true, message: '请输入代码', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  //purchasePrice: [{ type: 'number', required: true, message: '请输入采购价格', trigger: 'blur' }],
  //currencyId: [{ type: 'number', required: true, message: '请选择币种', trigger: 'change' }],
  //unitId: [{ type: 'number', required: true, message: '请选择单位', trigger: 'change' }],
  //taxRateId: [{ type: 'number', required: true, message: '请选择税率', trigger: 'change' }],
  //moq: [{ type: 'number', required: true, message: '请输入起订量', trigger: 'blur' }],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await CurrencyApi.getBasicCurrencies().then(res => {
    state.currencies = res.data;
  });
  await UnitApi.getBasicUnits().then(res => {
    state.units = res.data;
  });
  await TaxRateApi.getBasicTaxRates().then(res => {
    state.taxRates = res.data;
  });
  await BrandApi.getBasicBrands().then(res => {
    state.brands = res.data;
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await SkuApi.detail(state.id).then(res => {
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
        await SkuApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await SkuApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
        });
      }
      emitter.emit('sku-change');
    }
  });
};
onMounted(async () => {
  await detail();
  await init();
  if (state.form.spuId) {
    spuProps.updateForm({ productType: state.form.productType ?? '', uniqueValues: [state.form.spuId] });
  }
  spuProps.start();
});
</script>

<template>
  <q-view isScroll>
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.Sku.System_Sku_Add, license.Sku.System_Sku_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Sku.System_Sku_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="产品" path="spuId">
            <q-select
              :disabled="state.form.id ? true : false"
              :options="spuProps.options.value"
              v-model:value="state.form.spuId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SpuDto) => `${option.code}(${option.name})`"
              @scroll="spuProps.scroll"
              @search="spuProps.search"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="OPC" path="opc">
            <n-input v-model:value="state.form.opc" placeholder="请输入OPC" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="采购价格" path="purchasePrice">
            <n-input-number v-model:value="state.form.purchasePrice" :min="0" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="币种" path="currencyId">
            <q-select
              v-model:value="state.form.currencyId"
              :options="state.currencies"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.CurrencyDto) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="单位" path="unitId">
            <q-select
              v-model:value="state.form.unitId"
              :options="state.units"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.UnitDto) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="税率" path="taxRateId">
            <q-select
              v-model:value="state.form.taxRateId"
              :options="state.taxRates"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.TaxRateDto) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="起订量" path="moq">
            <n-input-number v-model:value="state.form.moq" :min="0" />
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
      :attributes="state.attributes.filter(x => x.scope == AttributeScopeEnum.Sku && !x.isKey && x.productType == state.form.productType)"
      v-model:value="state.form.otherAttributes"
      :disabled="state.action == ActionEnum.DETAIL"
    ></q-attribute-form>
  </q-view>
</template>

<style scoped lang="scss"></style>