<script lang="tsx" setup>
import { ActionEnum } from '@/enums';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'SpecAttributeValidateRuleForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as BasicData.SpecAttributeValidateRuleDto,
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    action: ActionEnum.ADD,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  expression: [
    { required: true, message: '请输入表达式', trigger: 'blur' },
    { max: 500, message: '不能多于500个字符', trigger: 'blur' },
  ],
  errorMessage: [
    { required: true, message: '请输入错误提示', trigger: 'blur' },
    { max: 200, message: '不能多于200个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = async (model?: BasicData.SpecAttributeValidateRuleDto) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (model) {
    state.modal.title = '修改校验规则';
    state.form = model!;
    state.action = ActionEnum.EDIT;
  } else {
    state.modal.title = '添加校验规则';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  // await SupplierApi.getBasicSuppliers().then(res => {
  //   state.suppliers = res.data;
  // });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      emits('save', state.form);
    }
  });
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
        <n-form-item-gi :span="24" label="表达式" path="expression">
          <n-input v-model:value="state.form.expression" placeholder="请输入表达式" :disabled="state.action == ActionEnum.EDIT" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="错误提示" path="errorMessage">
          <n-input v-model:value="state.form.errorMessage" placeholder="请输入错误提示" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="排序" path="sort">
          <n-input-number v-model:value="state.form.sort" :min="0" />
        </n-form-item-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
