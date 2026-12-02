<script lang="tsx" setup>
import EndProductCodeConfigApi from '@/api/end-product-code-config';
import SpuApi from '@/api/spu';
import { ProductTypeEnum } from '@/enums';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'EndProductCodeConfigForm' });
const emits = defineEmits(['refresh']);
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as BasicData.EndProductCodeConfigResponse,
    categoryDict: enumStore.getItems('EndProductCodeCategoryEnum'),
    degreesTypeDict: enumStore.getItems('DegreesTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], code: null },
  updateValue: (val?: number) => {
    const spu = spuProps.options.value.find(x => x.id == val);
    state.form.spuCode = spu?.code;
  },
  isLoad: false,
});
const ruleFormRef = ref<FormInst>();

const rules = reactive<FormRules>({
  category: [{ type: 'string', required: true, message: '请选择分类', trigger: 'change' }],
  code: [
    { type: 'string', required: true, message: '请输入成品代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  degreesType: [{ type: 'string', required: true, message: '请选择度数类型', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, reactive(initData()));
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改成品代码配置';
    await detail(id);
  } else {
    state.modal.title = '添加成品代码配置';
  }
  spuProps.start();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = async (id: number) => {
  await EndProductCodeConfigApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await EndProductCodeConfigApi.modify(state.form);
      } else {
        await EndProductCodeConfigApi.add(state.form);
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
        <n-form-item-gi :span="24" label="分类" path="category">
          <n-select v-model:value="state.form.category" :options="state.categoryDict" placeholder="请选择分类" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="产品" path="spuId">
          <q-select
            :options="spuProps.options.value"
            v-model:value="state.form.spuId"
            value-field="id"
            label-field="code"
            :render-label="(option: BasicData.SpuResponse) => `${option.code}(${option.name})`"
            @scroll="spuProps.scroll"
            @search="spuProps.search"
            @update:value="spuProps.updateValue"
            :disabled="state.form.id ? true : false"
            placeholder="请选择产品"
          />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="度数类型" path="degreesType">
          <n-select v-model:value="state.form.degreesType" :options="state.degreesTypeDict" placeholder="请选择度数类型" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="排序" path="sort">
          <n-input-number v-model:value="state.form.sort" placeholder="请输入排序" :min="0" />
        </n-form-item-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
