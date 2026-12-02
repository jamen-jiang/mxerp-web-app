<script lang="tsx" setup>
import SupplierApi from '@/api/supplier';
import TaxRateApi from '@/api/tax-rate';
import { useDictionaryStore, useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'SupplierForm' });
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const emits = defineEmits(['refresh']);

const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 700,
    },
    form: {} as BasicData.SupplierResponse,
    productTypeDict: enumStore.getItems('ProductTypeEnum'),
    taxRates: [] as Array<BasicData.TaxRateResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  code: [
    { required: true, message: '请输入供应商代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入供应商名称', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  shortName: [{ max: 100, message: '不能多于100个字符', trigger: 'blur' }],
  telephone: [{ max: 100, message: '不能多于100个字符', trigger: 'blur' }],
  fax: [{ max: 100, message: '不能多于100个字符', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改供应商';
    detail(id);
  } else {
    state.modal.title = '添加供应商';
  }
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {
  await TaxRateApi.getBasicTaxRates().then(res => {
    state.taxRates = res.data;
  });
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  SupplierApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await SupplierApi.modify(state.form);
      } else {
        await SupplierApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="供应商代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入供应商代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="供应商旧代码" path="oldCode">
            <n-input v-model:value="state.form.oldCode" placeholder="请输入供应商旧代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="供应商名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入供应商名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="数字代码" path="number">
            <n-input v-model:value="state.form.number" placeholder="请输入数字代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="供应商简称" path="shortName">
            <n-input v-model:value="state.form.shortName" placeholder="请输入供应商简称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="电话号码" path="telephone">
            <n-input v-model:value="state.form.telephone" placeholder="请输入电话号码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="传真" path="fax">
            <n-input v-model:value="state.form.fax" placeholder="请输入传真" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="邮箱" path="email">
            <n-input v-model:value="state.form.email" placeholder="请输入邮箱" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="负责人" path="contactPerson">
            <n-input v-model:value="state.form.contactPerson" placeholder="请输入负责人" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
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
        <n-gi :span="12">
          <n-form-item label="支付方式" path="payMode">
            <n-input v-model:value="state.form.payMode" placeholder="请输入支付方式" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="交货方式" path="deliveryMode">
            <n-input v-model:value="state.form.deliveryMode" placeholder="请输入交货方式" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="地址" path="address">
            <n-input v-model:value="state.form.address" placeholder="请输入地址" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
