<script lang="tsx" setup>
import { toTree } from '@/utils/array';
import RankApi from '@/api/rank';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
import { $t } from '@/locales';
defineOptions({ name: 'RankForm' });
const emits = defineEmits(['refresh']);
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as System.RankResponse,
    ranks: [] as Array<System.RankTreeResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入职级名称', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = async (id?: number, parentId?: number) => {
  Object.assign(state, initData());
  await init();
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改职级';
    await detail(id);
  } else {
    state.form.parentId = parentId;
    state.modal.title = '添加职级';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 初始化 */
const init = async () => {
  await RankApi.getBasicRanks().then(res => {
    state.ranks = toTree(res.data);
  });
};
const detail = async (id: number) => {
  RankApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  ruleFormRef.value?.validate(async errors => {
    if (!errors) {
      if (state.form.id) {
        await RankApi.modify(state.form);
      } else {
        await RankApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      closeDialog();
      emits('refresh');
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="80px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="职级名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入请输入职级名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="上级职级" path="parentId">
            <n-tree-select clearable v-model:value="state.form.parentId" :options="state.ranks" label-field="name" key-field="id" default-expand-all show-line></n-tree-select>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="排序" path="sort">
            <n-input-number v-model:value="state.form.sort" :min="0" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item :label="$t('Common.Remark')" path="remark">
            <n-input v-model:value="state.form.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>
<style scoped lang="scss"></style>
