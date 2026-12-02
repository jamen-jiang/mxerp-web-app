<script lang="tsx" setup>
import LensApi from '@/api/lens';
import SupplierApi from '@/api/supplier';
import CurrencyApi from '@/api/currency';
import { FormInst, FormItemRule, FormRules } from 'naive-ui';
import { useDictionaryStore } from '@/store/modules/dictionary';
import { useAuthStore } from '@/store/modules';
defineOptions({ name: 'LensForm' });
const authStore = useAuthStore();
const dictionaryStore = useDictionaryStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 1000,
    },
    form: { isEnable: true, purchasePrice: 0, cost: 0 } as BasicData.LensResponse,
    focuses: [] as Array<Base.ComboBoxItem> | undefined,
    refractions: [] as Array<Base.ComboBoxItem> | undefined,
    specialApplys: [] as Array<Base.ComboBoxItem> | undefined,
    technologys: [] as Array<Base.ComboBoxItem> | undefined,
    textures: [] as Array<Base.ComboBoxItem> | undefined,
    lensBrands: [] as Array<Base.ComboBoxItem> | undefined,
    lensTypes: [] as Array<Base.ComboBoxItem> | undefined,
    lensMaterials: [] as Array<Base.ComboBoxItem> | undefined,
    unitDict: dictionaryStore.getItems('Unit'),
    suppliers: [] as Array<BasicData.SupplierResponse>,
    currencys: [] as Array<BasicData.CurrencyResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  supplierCode: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  code: [
    { required: true, message: '请输入镜种代码', trigger: 'blur' },
    { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入镜种名称', trigger: 'blur' },
    { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  ],
  brand: [{ required: true, message: '请选择镜种品牌', trigger: 'change' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  material: [{ required: true, message: '请选择镜片材质', trigger: 'change' }],
  // purchasePrice: [{ type: 'number', required: true, message: '请输入采购价格', trigger: 'blur' }],
  // cost: [{ type: 'number', required: true, message: '请输入成本', trigger: 'blur' }],
  currencyCode: [{ required: true, message: '请选择币种代码', trigger: 'change' }],
  maxSPH: [
    { type: 'number', required: true, message: '请输入最大SPH', trigger: 'blur' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(Error(`最大SPH不是25的倍数`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  minSPH: [
    { type: 'number', required: true, message: '请输入最小SPH', trigger: 'blur' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(Error(`最小SPH不是25的倍数`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  maxCYL: [
    { type: 'number', required: true, message: '请输入最大CYL', trigger: 'blur' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(Error(`最大CYL不是25的倍数`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  minCYL: [
    { type: 'number', required: true, message: '请输入最小CYL', trigger: 'blur' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(Error(`最小CYL不是25的倍数`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  maxADD: [
    { type: 'number', required: true, message: '请输入最大ADD', trigger: 'blur' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(Error(`最大ADD不是25的倍数`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  minADD: [
    { type: 'number', required: true, message: '请输入最小ADD', trigger: 'blur' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(Error(`最小ADD不是25的倍数`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  size: [
    { required: true, message: '请输入size', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  refraction: [{ required: true, message: '请选择折射率', trigger: 'change' }],
  //technologyCode: [{ required: true, message: '请选择工艺特点', trigger: 'change' }],
  //focusCode: [{ required: true, message: '请选择焦点', trigger: 'change' }],
  //textureCode: [{ required: true, message: '请选择材质', trigger: 'change' }],
  //applyCode: [{ required: true, message: '请选择特殊应用', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  await init();
  if (id) {
    state.modal.title = '修改镜种';
    await detail(id);
  } else {
    state.modal.title = '添加镜种';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  state.focuses = dictionaryStore.getItems('Focus');
  state.refractions = dictionaryStore.getItems('Refraction');
  state.specialApplys = dictionaryStore.getItems('SpecialApply');
  state.technologys = dictionaryStore.getItems('Technology');
  state.textures = dictionaryStore.getItems('Texture');
  state.lensBrands = dictionaryStore.getItems('LensBrand');
  state.lensTypes = dictionaryStore.getItems('LensType');
  state.lensMaterials = dictionaryStore.getItems('LensMaterial');
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await CurrencyApi.getBasicCurrencies().then(res => {
    state.currencys = res.data;
  });
};
const detail = async (id: number) => {
  await LensApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  ruleFormRef.value?.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await LensApi.modify(state.form);
      } else {
        await LensApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
const hasPermission = computed(() => {
  // if ((authStore.userInfo.roleIds?.indexOf(1) ?? -1) != -1 || (authStore.userInfo.roleNames?.indexOf('香港财务部') ?? -1) != -1) {
  //   return true;
  // }
  return false;
});
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="110px">
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="供应商" path="supplierCode">
            <q-select :options="state.suppliers" v-model:value="state.form.supplierCode" value-field="code" :render-label="(option: BasicData.SupplierResponse) => `${option.code}(${option.name})`" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="镜种代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入镜种代码" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="镜种名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入镜种名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="镜种描述" path="description">
            <n-input v-model:value="state.form.description" placeholder="请输入镜种描述" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="镜种品牌" path="brand">
            <q-select v-model:value="state.form.brand" :options="state.lensBrands" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="类型" path="type">
            <q-select v-model:value="state.form.type" :options="state.lensTypes" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="镜片材料" path="material">
            <q-select v-model:value="state.form.material" :options="state.lensMaterials" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="最大SPH" path="maxSPH">
            <n-input-number v-model:value="state.form.maxSPH" placeholder="请输入最大SPH" :step="25" step-strictly />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="最小SPH" path="minSPH">
            <n-input-number v-model:value="state.form.minSPH" placeholder="请输入最小SPH" :step="25" step-strictly :max="0" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="最大CYL" path="maxCYL">
            <n-input-number v-model:value="state.form.maxCYL" placeholder="请输入最大CYL" :step="25" step-strictly :max="0" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="最小CYL" path="minCYL">
            <n-input-number v-model:value="state.form.minCYL" placeholder="请输入最小CYL" :step="25" step-strictly />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="最大ADD" path="maxADD">
            <n-input-number v-model:value="state.form.maxADD" placeholder="请输入最大ADD" :step="25" step-strictly />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="最小ADD" path="minADD">
            <n-input-number v-model:value="state.form.minADD" placeholder="请输入最小ADD" :step="25" step-strictly />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="Size" path="size">
            <n-input v-model:value="state.form.size" placeholder="请输入Size" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="单位" path="unit">
            <q-select v-model:value="state.form.unit" :options="state.unitDict" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="折射率" path="refraction">
            <q-select v-model:value="state.form.refraction" :options="state.refractions" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="工艺特点" path="technology">
            <q-select v-model:value="state.form.technology" :options="state.technologys" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="焦点" path="focus">
            <q-select v-model:value="state.form.focus" :options="state.focuses" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="材质" path="texture">
            <q-select v-model:value="state.form.texture" :options="state.textures" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="特殊应用" path="specialApply">
            <q-select v-model:value="state.form.specialApply" :options="state.specialApplys" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="货架1" path="shelf1">
            <n-input v-model:value="state.form.shelf1" placeholder="请输入货架1" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="货架2" path="shelf2">
            <n-input v-model:value="state.form.shelf2" placeholder="请输入货架2" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态" path="isEnable">
            <q-switch v-model:value="state.form.isEnable"></q-switch>
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6" v-if="hasPermission">
          <n-form-item label="采购价格" path="purchasePrice">
            <n-input-number v-model:value="state.form.purchasePrice" placeholder="请输入采购价格" :precision="2" :step="0.1" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="币种代码" path="currencyCode">
            <q-select :options="state.currencys" v-model:value="state.form.currencyCode" value-field="code" :render-label="(option: BasicData.CurrencyResponse) => `${option.code}(${option.name})`" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
