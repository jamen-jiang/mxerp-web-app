<script lang="tsx" setup>
import AttachmentApi from '@/api/attachment';
import CustomerSpuApi from '@/api/customer-spu';
import SalesSpuApi from '@/api/sales-spu';
import { AttachmentOwnerTypeEnum, ProductTypeEnum } from '@/enums';
import { FormInst, FormRules, UploadFileInfo } from 'naive-ui';
const attachmentUrl = import.meta.env.VITE_ATTACHMENT_URL;
defineOptions({ name: 'BulkOrderItemForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as Sales.BulkOrderItemDto,
    modal: {
      title: '',
      show: false,
      width: 1000,
      height: 700,
    },
    productType: undefined as ProductTypeEnum | undefined,
    storeId: undefined as number | undefined,
    customerGroupId: undefined as number | undefined,
    customerSpus: [] as Array<BasicData.CustomerSpuDto>,
    customerSpu: undefined as BasicData.CustomerSpuDto | undefined,
    attachments: [] as Array<Attachment.AttachmentDto>,
  };
  return data;
};
const customerSpuChange = (val?: number | null) => {
  state.customerSpu = state.customerSpus.find(item => item.id == val);
  state.form.customerSpuCode = state.customerSpu?.code ?? null;
  state.form.customerSpuBagNumber = state.customerSpu?.bagNumber ?? null;
  state.form.brandId = state.customerSpu?.brandId ?? null;
  state.form.brandCode = state.customerSpu?.brandCode ?? null;
  state.form.brandName = state.customerSpu?.brandName ?? null;
};
const state = reactive(initData());
const salesSpuProps = useSelect<BasicData.SalesSpuDto, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: state.productType ?? '', uniqueKeys: [], customerGroupId: null, code: null },
  updateValue: async (val?: number | null) => {
    const salesSpu = salesSpuProps.options.value.find(item => item.id == val);
    if (!salesSpu) {
      state.form.skuInfos = [];
    }
    await AttachmentApi.getAttachments(AttachmentOwnerTypeEnum.SalesLens, salesSpu?.id).then(res => {
      state.attachments = res.data;
    });
    state.form.salesSpuId = salesSpu?.id ?? null;
    state.form.salesSpuCode = salesSpu?.code ?? null;
    state.form.salesSpuName = salesSpu?.name ?? null;
    state.form.salesSpuDescription = salesSpu?.description ?? null;
    state.form.packetInfo = salesSpu?.bulkOrderPacketInfo ?? null;
    state.form.customerSpuId = null;
    state.form.customerSpuCode = null;
    state.form.customerSpuBagNumber = null;
    state.form.brandId = null;
    state.form.brandCode = null;
    state.form.brandName = null;
  },
  isLoad: false,
});

const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  salesSpuId: [{ type: 'number', required: true, message: '请选择销售产品', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum, storeId: number, customerGroupId: number, model?: Sales.BulkOrderItemDto) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.storeId = storeId;
  state.customerGroupId = customerGroupId;
  state.productType = productType;
  if (model) {
    state.modal.title = '修改产品';
    state.form = model;
    debugger;
    await AttachmentApi.get(model.attachmentIds ?? []).then(res => {
      state.attachments = res.data;
    });
  } else {
    state.modal.title = '添加产品';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  await CustomerSpuApi.getBasicCustomerSpus().then(res => {
    state.customerSpus = res.data;
  });
};
const handleImgUpload = (options: { file: UploadFileInfo }) => {
  if (options.file.status == 'removed') {
    state.attachments = state.attachments?.filter(x => x.fileName != options.file.name);
    return;
  }
  const params: Attachment.AttachmentUploadRequest = { file: options.file.file ?? undefined, ownerId: undefined, ownerType: AttachmentOwnerTypeEnum.BulkOrderItem };
  AttachmentApi.upload(params).then(res => {
    if (!state.attachments) state.attachments = [];
    state.attachments.push(res.data);
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      if (!state.form.salesSpuId) {
        window.$message?.error('销售产品不能为空!');
        return;
      }
      if ((state.form.skuInfos?.length ?? 0) <= 0) {
        window.$message?.error('数量总数不能为0!');
        return;
      }
      state.form.skuInfos?.forEach(item => {
        state.form.qty = (state.form.qty ?? 0) + (item.qty ?? 0);
      });
      state.form.attachmentIds = state.attachments?.map(item => item.id ?? 0);
      emits('save', state.form);
    }
  });
};
const files = computed(() => {
  return state.attachments?.map(item => {
    return { name: item.fileName, url: `${attachmentUrl}${item.savePath}`, status: 'finished' } as UploadFileInfo;
  });
});
watch(
  () => state.form.skuInfos,
  async val => {
    const salesSpuId = val ? val[0].salesSpuId : null;
    if (salesSpuId != state.form.salesSpuId) {
      salesSpuProps.updateForm({ uniqueKeys: salesSpuId ? [salesSpuId] : [] });
      await salesSpuProps.start();
      await salesSpuProps.updateValue(salesSpuId);
    }
  }
);
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">保存</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="销售产品代码">
            <n-input disabled :value="state.form.salesSpuCode" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品名称">
            <n-input disabled :value="state.form.salesSpuName" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客人产品" path="customerSpuId">
            <q-select
              :options="state.customerSpus.filter(x => x.customerGroupId == state.customerGroupId && x.salesSpuCode == state.form.salesSpuCode)"
              v-model:value="state.form.customerSpuId"
              value-field="id"
              label-field="code"
              @update:value="customerSpuChange"
              :render-label="(option: BasicData.CustomerSpuDto) => `${option.code}`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="品牌">
            <n-input disabled :value="state.form.brandCode" placeholder="" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="包装信息" path="packetInfo">
            <n-input v-model:value="state.form.packetInfo" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="镜袋图片">
            <n-upload :file-list="files" list-type="image-card" @change="handleImgUpload" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <q-sku-info-view is-edit is-sales v-model:sku-infos="state.form.skuInfos" :product-type="state.productType" :customer-group-id="state.customerGroupId"></q-sku-info-view>
  </q-modal>
</template>

<style scoped lang="scss"></style>
