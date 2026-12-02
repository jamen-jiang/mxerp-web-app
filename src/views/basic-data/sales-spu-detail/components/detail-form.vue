<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import WarehouseApi from '@/api/warehouse';
import WorkStepApi from '@/api/work-step';
import SpuApi from '@/api/spu';
import { ProductTypeEnum } from '@/enums';
defineOptions({ name: 'SalesSpuAssignItemForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['saveDetail']);
const initData = () => {
  let data = {
    form: {} as BasicData.SalesSpuAssignItemResponse,
    modal: {
      title: '',
      show: false,
      width: 500,
    },
    productType: ProductTypeEnum.EndProduct,
    warehouses: [] as Array<BasicData.WarehouseResponse>,
    workSteps: [] as Array<BasicData.WorkStepResponse>,
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: state.productType, uniqueValues: [], code: null },
  updateValue: (val?: number) => {
    let spu = spuProps.options.value.find(x => x.id == val);
    state.form.spuCode = spu?.code;
    state.form.spuName = spu?.name;
    state.form.spuDescription = spu?.description;
    state.form.supplierCode = spu?.supplierCode;
    state.form.supplierName = spu?.supplierName;
  },
  isLoad: true,
});
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  spuId: [{ type: 'number', required: true, message: '请选择产品', trigger: 'change' }],
  warehouseId: [{ type: 'number', required: true, message: '请选择仓库', trigger: 'change' }],
  sequence: [{ type: 'number', required: true, message: '请输入序列', trigger: 'blur' }],
  // workStepIds: [{ type: 'array', required: true, message: '请选择工序', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum, model?: BasicData.SalesSpuAssignItemResponse) => {
  Object.assign(state, initData());
  state.productType = productType;
  state.modal.show = true;
  spuProps.updateForm({ productType: state.productType });
  if (model) {
    state.modal.title = '修改分配项';
    state.form = model!;
  } else {
    state.modal.title = '添加分配项';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await WorkStepApi.getBasicWorkSteps().then(res => {
    state.workSteps = res.data;
  });
};
const warehouseChange = async (val?: number) => {
  const warehouse = state.warehouses.find(item => item.id == val);
  state.form.warehouseCode = warehouse?.code;
  state.form.warehouseName = warehouse?.name;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      // state.form.workSteps = [];
      // if (state.form.workStepIds) {
      //   state.workSteps.forEach(item => {
      //     if (state.form.workStepIds?.indexOf(item.id ?? 0) != -1) {
      //       state.form.workSteps?.push(item);
      //     }
      //   });
      // }
      emits('saveDetail', state.form);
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
        <n-gi :span="24">
          <n-form-item label="序列" path="sequence">
            <n-input-number v-model:value="state.form.sequence" placeholder="请输入序列" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="产品" path="spuId">
            <q-select
              :options="spuProps.options.value"
              v-model:value="state.form.spuId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SpuResponse) => `${option.code}(${option.name})`"
              @scroll="spuProps.scroll"
              @search="spuProps.search"
              @update:value="spuProps.updateValue"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="仓库" path="warehouseId">
            <q-select
              :options="state.warehouses"
              v-model:value="state.form.warehouseId"
              value-field="id"
              :render-label="(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`"
              @update:value="warehouseChange"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="是否优先订购" path="isPriorityCustomized">
            <q-switch v-model:value="state.form.isPriorityCustomized"></q-switch>
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="24">
          <n-form-item label="工序列表" path="workStepIds">
            <q-select :options="state.workSteps" multiple v-model:value="state.form.workStepIds" label-field="code" value-field="id" />
          </n-form-item>
        </n-gi> -->
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
