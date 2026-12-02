<script lang="tsx" setup>
import { ActionEnum, AttachmentOwnerTypeEnum, AttributeScopeEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules, UploadFileInfo } from 'naive-ui';
import { useAttributeStore, useEnumStore, useTabStore } from '@/store/modules';
import SpuApi from '@/api/spu';
import { $t } from '@/locales';
import SupplierApi from '@/api/supplier';
import CurrencyApi from '@/api/currency';
import UnitApi from '@/api/unit';
import TaxRateApi from '@/api/tax-rate';
import SpuBrandApi from '@/api/spu-brand';
import CompanyApi from '@/api/company';
import AttachmentApi from '@/api/attachment';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'SpuDetail' });
const attachmentUrl = import.meta.env.VITE_ATTACHMENT_URL;
const attributeStore = useAttributeStore();
const enumStore = useEnumStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: { productType: route.query.productType } as BasicData.SpuResponse,
    id: route.query.id as unknown as number | undefined,
    attributes: attributeStore.attributes,
    suppliers: [] as Array<BasicData.SupplierResponse>,
    currencies: [] as Array<BasicData.CurrencyResponse>,
    units: [] as Array<BasicData.UnitResponse>,
    taxRates: [] as Array<BasicData.TaxRateResponse>,
    spuBrands: [] as Array<BasicData.SpuBrandResponse>,
    companies: [] as Array<BasicData.CompanyResponse>,
    spuGroupDict: enumStore.getItems('SpuGroupEnum'),
    action: route.query.action as ActionEnum,
    attachments: [] as Array<Attachment.AttachmentResponse> | undefined,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const attributeFormRef = ref();
const rules = reactive<FormRules>({
  supplierId: [{ type: 'number', required: true, message: '请选择供应商', trigger: 'change' }],
  //brandId: [{ type: 'number', required: true, message: '请选择品牌', trigger: 'change' }],
  code: [
    { required: true, message: '请输入代码', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  purchasePrice: [{ type: 'number', required: true, message: '请输入采购价格', trigger: 'blur' }],
  currencyId: [{ type: 'number', required: true, message: '请选择币种', trigger: 'change' }],
  unitId: [{ type: 'number', required: true, message: '请选择单位', trigger: 'change' }],
  //taxRateId: [{ type: 'number', required: true, message: '请选择税率', trigger: 'change' }],
  //moq: [{ type: 'number', required: true, message: '请输入起订量', trigger: 'blur' }],
});
const files = computed(() => {
  return state.attachments?.map(item => {
    return { name: item.fileName, url: `${attachmentUrl}${item.savePath}`, status: 'finished' } as UploadFileInfo;
  });
});
/** 加载基础数据,字典等 */
const init = async () => {
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await CurrencyApi.getBasicCurrencies().then(res => {
    state.currencies = res.data;
  });
  await UnitApi.getBasicUnits().then(res => {
    state.units = res.data;
  });
  await TaxRateApi.getBasicTaxRates().then(res => {
    state.taxRates = res.data;
  });
  await SpuBrandApi.getBasicSpuBrands().then(res => {
    state.spuBrands = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await SpuApi.detail(state.id).then(res => {
    state.form = res.data;
  });
  await AttachmentApi.getAttachments(AttachmentOwnerTypeEnum.Spu, state.id).then(res => {
    state.attachments = res.data;
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await attributeFormRef.value.validate();
      if (!state.form.id) {
        await SpuApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await SpuApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
          state.action = ActionEnum.DETAIL;
        });
      }
      emitter.emit('spu-change');
    }
  });
};
const handleImgUpload = (options: { file: UploadFileInfo }) => {
  if (options.file.status == 'removed') {
    state.attachments = state.attachments?.filter(x => x.fileName != options.file.name);
    return;
  }
  const params: Attachment.AttachmentUploadRequest = { file: options.file.file ?? undefined, ownerId: undefined, ownerType: AttachmentOwnerTypeEnum.SalesLens };
  AttachmentApi.upload(params).then(res => {
    if (!state.attachments) state.attachments = [];
    state.attachments.push(res.data);
  });
};
onMounted(async () => {
  await detail();
  await init();
});
</script>

<template>
  <q-view isScroll>
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.Spu.System_Spu_Add, license.Spu.System_Spu_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Spu.System_Spu_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-form-item-gi :span="6" label="组别" path="group">
          <q-select v-model:value="state.form.group" :options="state.spuGroupDict" :render-label="(option: Base.ComboBoxItem) => $t(`SpuGroupEnum.${option.value}`)" />
        </n-form-item-gi>
        <n-gi :span="6">
          <n-form-item label="供应商" path="supplierId">
            <q-select
              v-model:value="state.form.supplierId"
              :options="state.suppliers"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SupplierResponse) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="品牌" path="brandId">
            <q-select
              v-model:value="state.form.brandId"
              :options="state.spuBrands"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SpuBrandResponse) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="描述" path="description">
            <n-input v-model:value="state.form.description" placeholder="请输入描述" />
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
              :render-label="(option: BasicData.CurrencyResponse) => `${option.code}(${option.name})`"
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
              :render-label="(option: BasicData.UnitResponse) => `${option.code}(${option.name})`"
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
              :render-label="(option: BasicData.TaxRateResponse) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="起订量" path="moq">
            <n-input-number v-model:value="state.form.moq" :min="0" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="使用公司" path="companyIds">
            <q-select
              v-model:value="state.form.companyIds"
              :options="state.companies"
              value-field="id"
              label-field="code"
              multiple
              :render-label="(option: BasicData.SupplierResponse) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <q-attribute-form
      ref="attributeFormRef"
      :attributes="state.attributes.filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.form.productType)"
      v-model:value="state.form.attributes"
      :disabled="state.action == ActionEnum.DETAIL"
    ></q-attribute-form>
    <n-grid :x-gap="10" :y-gap="10">
      <n-gi :span="24">
        <n-form-item label="产品图片">
          <n-upload :file-list="files" list-type="image-card" @change="handleImgUpload" />
        </n-form-item>
      </n-gi>
    </n-grid>
  </q-view>
</template>

<style scoped lang="scss"></style>
