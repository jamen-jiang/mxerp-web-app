<script lang="tsx" setup>
import CompanyApi from '@/api/company';
import { ActionEnum } from '@/enums';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'StoreContactForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as BasicData.StoreContactResponse,
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    action: ActionEnum.ADD,
    companies: [] as Array<BasicData.CompanyResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  companyId: [{ type: 'number', required: true, message: '请选择公司', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (model?: BasicData.StoreContactResponse) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (model) {
    state.modal.title = '修改联系人';
    state.form = model!;
    state.action = ActionEnum.EDIT;
  } else {
    state.modal.title = '添加联系人';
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
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      emits('save', state.form);
    }
  });
};
const companyChange = (val?: number | null) => {
  const company = state.companies.find(x => x.id == val);
  state.form.companyCode = company?.code;
  state.form.companyName = company?.name;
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
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">保存</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-form-item-gi :span="24" label="姓名" path="name">
          <n-input v-model:value="state.form.name" placeholder="请输入姓名" />
        </n-form-item-gi>
        <n-gi :span="24">
          <n-form-item label="公司" path="companyId">
            <q-select
              :options="state.companies"
              v-model:value="state.form.companyId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.CompanyResponse) => `${option.code}(${option.name})`"
              @update-value="companyChange"
            />
          </n-form-item>
        </n-gi>
        <n-form-item-gi :span="24" label="电话号码" path="telephone">
          <n-input v-model:value="state.form.telephone" placeholder="请输入电话号码" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="地区" path="area">
          <n-input v-model:value="state.form.area" placeholder="请输入地区" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="地址" path="address">
          <n-input v-model:value="state.form.address" />
        </n-form-item-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
