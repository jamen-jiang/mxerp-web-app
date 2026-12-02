<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'RoutingStepForm' });
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as BasicData.RoutingStepPayload,
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    workSteps: [] as Array<BasicData.WorkStepResponse>,
    existsIds: [] as Array<number>,
    isEdit: false,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  workStepId: [{ type: 'number', required: true, message: '请选择工序', trigger: 'change' }],
});
const options = computed(() => state.workSteps.filter(x => !state.existsIds.includes(x.id ?? 0)));
// 打开弹窗
const openDialog = async (model: BasicData.RoutingStepPayload | undefined, workSteps: Array<BasicData.WorkStepResponse>, existsIds: Array<number>) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.workSteps = workSteps;
  state.existsIds = existsIds;
  if (model) {
    state.modal.title = '修改工序';
    state.form = { ...model };
    state.isEdit = true;
  } else {
    state.modal.title = '添加工序';
    state.form = { workStepId: null, sequence: 0, isMust: false, timeInMins: null, remark: null };
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      emits('save', state.form, state.isEdit);
      closeDialog();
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="90px">
      <n-grid :x-gap="10">
        <n-form-item-gi :span="24" label="工序" path="workStepId">
          <q-select
            :options="options"
            v-model:value="state.form.workStepId"
            label-field="code"
            value-field="id"
            filterable
            :render-label="(option: BasicData.WorkStepResponse) => `${option.code}(${option.name})`"
          />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="必做" path="isMust">
          <q-switch v-model:value="state.form.isMust" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="工时(分)" path="timeInMins">
          <n-input-number v-model:value="state.form.timeInMins" placeholder="请输入工时" :min="0" :precision="0" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="备注" path="remark">
          <n-input v-model:value="state.form.remark" placeholder="请输入备注" />
        </n-form-item-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
