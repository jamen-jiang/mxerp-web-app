<script lang="tsx" setup>
import PositionApi from '@/api/position';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'PositionForm' });
const enumStore = useEnumStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as BasicData.PositionResponse,
    positionCategoryDict: enumStore.getItems('PositionCategoryEnum'),
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  code: [
    { required: true, message: '请输入仓位代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入仓位名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改仓位';
    detail(id);
  } else {
    state.modal.title = '添加仓位';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  PositionApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await PositionApi.modify(state.form);
      } else {
        await PositionApi.add(state.form);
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
        <n-gi :span="24">
          <n-form-item label="分类" path="category">
            <q-select v-model:value="state.form.category" :options="state.positionCategoryDict" :render-label="(option: Base.ComboBoxItem) => $t(`PositionCategoryEnum.${option.value}`)" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="仓位代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入仓位代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="仓位名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入仓位名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="仓位简称" path="shortName">
            <n-input v-model:value="state.form.shortName" placeholder="请输入仓位简称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="成品代码" path="endProductCode">
            <n-input v-model:value="state.form.endProductCode" placeholder="请输入成品代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="半成品代码" path="semiProductCode">
            <n-input v-model:value="state.form.semiProductCode" placeholder="请输入半成品代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="排序" path="sort">
            <n-input-number v-model:value="state.form.sort" placeholder="请输入排序" />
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
