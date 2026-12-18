<script lang="tsx" setup>
import AttachmentApi from '@/api/attachment';
import BrandApi from '@/api/brand';
import CustomerSpuApi from '@/api/customer-spu';
import SalesSpuApi from '@/api/sales-spu';
import { AttachmentOwnerTypeEnum, ProductTypeEnum } from '@/enums';
import { FormInst, FormRules, UploadFileInfo } from 'naive-ui';
defineOptions({ name: 'CustomerSpuForm' });
const attachmentUrl = import.meta.env.VITE_ATTACHMENT_URL;
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 700,
      height: 450,
    },
    form: {} as BasicData.CustomerSpuDto,
    brands: [] as Array<BasicData.BrandDto>,
    attachments: [] as Array<Attachment.AttachmentDto> | undefined,
  };
  return data;
};
const state = reactive(initData());
const salesSpuProps = useSelect<BasicData.SalesSpuDto, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: state.form.productType ?? '', uniqueKeys: [], customerGroupId: null, code: null },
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
/** 加载基础数据,字典等 */
const init = async () => {
  await BrandApi.getBasicBrands().then(res => {
    state.brands = res.data;
  });
};
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  salesSpuId: [{ type: 'number', required: true, message: '请选择销售产品', trigger: 'change' }],
  code: [
    { required: true, message: '请输入客人产品代码', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入客人产品名称', trigger: 'blur' },
    { max: 200, message: '不能多于200个字符', trigger: 'blur' },
  ],
  brandId: [{ type: 'number', required: true, message: '请选择品牌', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum, id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改客人产品';
    await detail(id);
  } else {
    state.modal.title = '添加客人产品';
    state.form.productType = productType;
  }
  await init();
  salesSpuProps.updateForm({ productType: productType, customerGroupId: state.form.customerGroupId, uniqueKeys: state.form.salesSpuId ? [state.form.salesSpuId] : [] });
  salesSpuProps.start();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = async (id: number) => {
  await CustomerSpuApi.detail(id).then(res => {
    state.form = res.data;
  });
  await AttachmentApi.getAttachments(AttachmentOwnerTypeEnum.CustomerLens, id).then(res => {
    state.attachments = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      state.form.attachmentIds = state.attachments?.map(item => item.id ?? 0);
      if (state.form.id) {
        await CustomerSpuApi.modify(state.form);
      } else {
        await CustomerSpuApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
const handleImgUpload = (options: { file: UploadFileInfo }) => {
  if (options.file.status == 'removed') {
    state.attachments = state.attachments?.filter(x => x.fileName != options.file.name);
    return;
  }
  const params: Attachment.AttachmentUploadRequest = { file: options.file.file ?? undefined, ownerId: undefined, ownerType: AttachmentOwnerTypeEnum.CustomerLens };
  AttachmentApi.upload(params).then(res => {
    if (!state.attachments) state.attachments = [];
    state.attachments.push(res.data);
  });
};
const files = computed(() => {
  return state.attachments?.map(item => {
    return { name: item.fileName, url: `${attachmentUrl}${item.savePath}`, status: 'finished' } as UploadFileInfo;
  });
});
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="120px">
      <n-grid :x-gap="10">
        <n-gi :span="8">
          <n-form-item label="客人产品代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入客人产品代码" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="客人产品名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入客人产品名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item label="客人产品镜袋编号" path="bagNumber">
            <n-input v-model:value="state.form.bagNumber" placeholder="请输入客人产品镜袋编号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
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
        <n-gi :span="8">
          <n-form-item label="品牌" path="brandId">
            <q-select :options="state.brands" v-model:value="state.form.brandId" label-field="code" value-field="id" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="镜袋图片">
            <n-upload :file-list="files" list-type="image-card" @change="handleImgUpload" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
