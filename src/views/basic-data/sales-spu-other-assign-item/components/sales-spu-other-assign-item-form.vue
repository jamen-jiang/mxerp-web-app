<script lang="tsx" setup>
import ProcessApi from '@/api/process';
import SalesSpuApi from '@/api/sales-spu';
import SalesSpuOtherAssignItemApi from '@/api/sales-spu-other-assign-item';
import SpuApi from '@/api/spu';
import WarehouseApi from '@/api/warehouse';
import { ProcessTypeEnum, ProductTypeEnum } from '@/enums';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'SalesSpuOtherAssignItemForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as BasicData.SalesSpuOtherAssignItemDto,
    warehouses: [] as Array<BasicData.WarehouseDto>,
    processes: [] as Array<BasicData.ProcessDto>,
  };
  return data;
};
const state = reactive(initData());
const salesSpuProps = useSelect<BasicData.SalesSpuDto, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueKeys: [], customerGroupId: null, code: null },
  updateValue: (val?: number | null) => {
    const salesSpu = salesSpuProps.options.value.find(x => x.id == val);
    state.form.salesSpuCode = salesSpu?.code;
    state.form.salesSpuName = salesSpu?.name;
    state.form.customerGroupId = salesSpu?.customerGroupId;
    state.form.customerGroupCode = salesSpu?.customerGroupCode;
    state.form.customerGroupName = salesSpu?.customerGroupName;
  },
  isLoad: false,
});
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueKeys: [], code: null },
  updateValue: (val?: number) => {
    let spu = spuProps.options.value.find(x => x.id == val);
    state.form.spuCode = spu?.code;
    state.form.spuName = spu?.name;
    state.form.spuDescription = spu?.description;
    state.form.supplierCode = spu?.supplierCode;
    state.form.supplierName = spu?.supplierName;
  },
  isLoad: false,
});
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  salesSpuId: [{ type: 'number', required: true, message: '请选择销售产品', trigger: 'change' }],
  coating: [{ type: 'string', required: true, message: '请选择焗色', trigger: 'change' }],
  spuId: [{ type: 'number', required: true, message: '请选择产品', trigger: 'change' }],
  warehouseId: [{ type: 'number', required: true, message: '请选择仓库', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, reactive(initData()));
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改销售产品其他分配项';
    await detail(id);
  } else {
    state.modal.title = '添加销售产品其他分配项';
  }
  await init();
  if (state.form.salesSpuId) {
    salesSpuProps.updateForm({ uniqueKeys: [state.form.salesSpuId] });
  }
  salesSpuProps.start();
  if (state.form.spuId) {
    spuProps.updateForm({ uniqueKeys: [state.form.spuId] });
  }
  spuProps.start();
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
  await ProcessApi.getBasicProcesses().then(res => {
    state.processes = res.data;
  });
};
const detail = async (id: number) => {
  await SalesSpuOtherAssignItemApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await SalesSpuOtherAssignItemApi.modify(state.form);
      } else {
        await SalesSpuOtherAssignItemApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
const warehouseChange = async (val?: number) => {
  const warehouse = state.warehouses.find(item => item.id == val);
  state.form.warehouseCode = warehouse?.code;
  state.form.warehouseName = warehouse?.name;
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
          <n-form-item label="销售产品" path="salesSpuId">
            <q-select
              :options="salesSpuProps.options.value"
              v-model:value="state.form.salesSpuId"
              value-field="id"
              label-field="code"
              @scroll="salesSpuProps.scroll"
              @search="salesSpuProps.search"
              @update-value="salesSpuProps.updateValue"
              :render-label="(option: BasicData.SalesSpuDto) => `${option.code}(${option.customerGroupCode})`"
            />
          </n-form-item>
        </n-gi>
        <n-form-item-gi :span="24" label="焗色" path="coating">
          <q-select v-model:value="state.form.coating" :options="state.processes.filter(x => x.type == ProcessTypeEnum.Coating)" label-field="code" value-field="code" />
        </n-form-item-gi>
        <n-gi :span="24">
          <n-form-item label="产品" path="spuId">
            <q-select
              :options="spuProps.options.value"
              v-model:value="state.form.spuId"
              value-field="id"
              label-field="code"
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
              :render-label="(option: BasicData.WarehouseDto) => `${option.code}(${option.name})`"
              @update:value="warehouseChange"
            />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
