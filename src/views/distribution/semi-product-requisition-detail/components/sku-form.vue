<script lang="ts" setup>
import { FormInst, FormRules, SelectOption } from 'naive-ui';
import { useEnumStore } from '@/store/modules';
import { EyeTypeEnum } from '@/enums';

defineOptions({ name: 'SemiProductRequisitionSkuForm' });

const props = defineProps<{
  suppliers: Array<BasicData.SupplierDto>;
}>();

const emits = defineEmits<{
  save: [sku: Distribution.SemiProductRequisitionItemSkuDto];
}>();

const enumStore = useEnumStore();
const ruleFormRef = ref<FormInst>();

const initData = () => ({
  form: {
    spuCode: '',
    diameter: null,
    base: null,
    add: null,
    eyeType: null,
    supplierId: null,
    forecast: null,
    requisitionQty: 0,
    price: null
  } as Distribution.SemiProductRequisitionItemSkuDto,
  modal: {
    title: '',
    show: false,
    width: 900,
    height: 430
  }
});

const state = reactive(initData());

const rules = reactive<FormRules>({
  spuCode: [{ required: true, message: '请输入毛料代码', trigger: 'blur' }],
  diameter: [{ required: true, type: 'number', message: '请输入直径', trigger: 'change' }],
  base: [{ required: true, type: 'number', message: '请输入面弯', trigger: 'change' }],
  add: [{ required: true, type: 'number', message: '请输入Add', trigger: 'change' }],
  eyeType: [{ required: true, message: '请选择EyeType', trigger: 'change' }],
  supplierId: [{ required: true, type: 'number', message: '请选择供应商', trigger: 'change' }],
  forecast: [{ required: true, type: 'number', message: '请输入预测数量', trigger: 'change' }],
  price: [{ required: true, type: 'number', message: '请输入单价', trigger: 'change' }]
});

const eyeTypeOptions = computed<SelectOption[]>(
  () =>
    (enumStore.getItems('EyeTypeEnum') as SelectOption[] | undefined) ??
    Object.values(EyeTypeEnum).map(value => ({
      value,
      label: value
    }))
);

const supplierOptions = computed<SelectOption[]>(() =>
  props.suppliers.map(item => ({
    label: item.code ?? item.name ?? '',
    value: item.id ?? 0
  }))
);

const requisitionQty = computed(() => (state.form.forecast ?? 0) * 3);

const openDialog = (model?: Distribution.SemiProductRequisitionItemSkuDto) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (model) {
    state.modal.title = '修改规格';
    state.form = {
      id: model.id,
      spuCode: model.spuCode ?? '',
      diameter: model.diameter ?? null,
      base: model.base ?? null,
      add: model.add ?? null,
      eyeType: model.eyeType ?? null,
      supplierId: model.supplierId ?? null,
      forecast: model.forecast ?? null,
      requisitionQty: model.requisitionQty ?? 0,
      price: model.price ?? null
    };
  } else {
    state.modal.title = '添加规格';
  }
};

const closeDialog = () => {
  state.modal.show = false;
};

const save = async () => {
  if (!ruleFormRef.value) return;
  try {
    await ruleFormRef.value.validate();
  } catch {
    return;
  }
  const spuCode = (state.form.spuCode ?? '').trim();
  if (!spuCode) {
    window.$message?.error('请输入毛料代码!');
    return;
  }
  emits('save', {
    id: state.form.id,
    spuCode,
    diameter: state.form.diameter ?? 0,
    base: state.form.base ?? 0,
    add: state.form.add ?? 0,
    eyeType: state.form.eyeType ?? null,
    supplierId: state.form.supplierId ?? 0,
    forecast: state.form.forecast ?? 0,
    requisitionQty: requisitionQty.value,
    price: state.form.price ?? 0
  });
};

defineExpose({
  openDialog,
  closeDialog
});
</script>

<template>
  <q-modal
    :title="state.modal.title"
    v-model:show="state.modal.show"
    :width="state.modal.width"
    :height="state.modal.height"
  >
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">保存</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="8">
          <n-form-item label="毛料代码" path="spuCode">
            <n-input v-model:value="state.form.spuCode" clearable placeholder="请输入毛料代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="直径" path="diameter">
            <n-input-number
              v-model:value="state.form.diameter"
              :show-button="false"
              clearable
              placeholder="请输入直径"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="面弯" path="base">
            <n-input-number v-model:value="state.form.base" :show-button="false" clearable placeholder="请输入面弯" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="Add" path="add">
            <n-input-number v-model:value="state.form.add" :show-button="false" clearable placeholder="请输入Add" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="EyeType" path="eyeType">
            <n-select v-model:value="state.form.eyeType" clearable :options="eyeTypeOptions" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="供应商" path="supplierId">
            <n-select v-model:value="state.form.supplierId" clearable filterable :options="supplierOptions" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="预测数量" path="forecast">
            <n-input-number
              v-model:value="state.form.forecast"
              :show-button="false"
              clearable
              placeholder="请输入预测数量"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="备货数量">
            <n-input :value="String(requisitionQty)" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="单价" path="price">
            <n-input-number v-model:value="state.form.price" :show-button="false" clearable placeholder="请输入单价" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
