<script lang="tsx" setup>
import DetailForm from './components/detail-form.vue';
import RoutingForm from './components/routing-form.vue';
import CompanyApi from '@/api/company';
import { Columns } from '@/components/table/types';
import { ActionEnum, AttachmentOwnerTypeEnum, AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules, UploadFileInfo } from 'naive-ui';
import { useAttributeStore, useAuthStore, useTabStore } from '@/store/modules';
import SalesSpuApi from '@/api/sales-spu';
import AttachmentApi from '@/api/attachment';
import CurrencyApi from '@/api/currency';
import { $t } from '@/locales';
import WorkStepApi from '@/api/work-step';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'SalesSpuDetail' });
const attachmentUrl = import.meta.env.VITE_ATTACHMENT_URL;
const attributeStore = useAttributeStore();
const route = useRoute();
const tabStore = useTabStore();
const authStore = useAuthStore();
const initData = () => {
  let data = {
    form: { price: 0, productType: route.query.productType as ProductTypeEnum } as BasicData.SalesSpuResponse,
    currencys: [] as Array<BasicData.CurrencyResponse>,
    attachments: [] as Array<Attachment.AttachmentResponse> | undefined,
    markingAttachments: [] as Array<Attachment.AttachmentResponse> | undefined,
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
    attributes: attributeStore.attributes,
    workSteps: [] as Array<BasicData.WorkStepResponse>,
    companies: [] as Array<BasicData.CompanyResponse>,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.SalesSpuAssignItemResponse, Base.PageRequest>({
  rowKey: row => `${row.spuId}|${row.warehouseId}`,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      key: 'sequence',
      title: '序列',
      width: 60,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCode,
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuName,
    },
    {
      key: 'spuDescription',
      title: '产品描述',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuDescription,
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.warehouseCode,
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.warehouseName,
    },
    {
      key: 'isPriorityCustomized',
      title: '是否优先订购',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.isPriorityCustomized} disabled />;
      },
    },
    // {
    //   key: 'workSteps',
    //   title: '工序列表',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   fixed: 'left',
    //   render: row => {
    //     return row.workSteps?.map(item => item.code).join(',');
    //   },
    // },
  ],
});
const detailFormRef = ref();
const routingFormRef = ref();
/** 路线表格的勾选状态（分配项表格用的是 useTable 的 form） */
const routingSelection = reactive({ uniqueValues: [] as Array<number | string> });
/** 路线表格列 */
const routingColumns: Columns<BasicData.SalesSpuRoutingResponse> = [
  {
    type: 'selection',
    width: 30,
    fixed: 'left',
  },
  {
    key: 'spuCode',
    title: '产品代码',
    width: 150,
    align: 'center',
    ellipsis: { tooltip: true },
    render: row => row.spuCode,
  },
  {
    key: 'spuName',
    title: '产品名称',
    width: 150,
    align: 'center',
    ellipsis: { tooltip: true },
    render: row => row.spuName,
  },
  {
    key: 'routingCode',
    title: '路线代码',
    width: 120,
    align: 'center',
    ellipsis: { tooltip: true },
    render: row => row.routingCode,
  },
  {
    key: 'routingName',
    title: '路线名称',
    width: 180,
    align: 'center',
    ellipsis: { tooltip: true },
    render: row => row.routingName,
  },
];
const attributeFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  customerId: [{ type: 'number', required: true, message: '请选择客户', trigger: 'change' }],
  price: [{ type: 'number', required: true, message: '请输入价格', trigger: 'blur' }],
  code: [
    { required: true, message: '请输入销售产品代码', trigger: 'blur' },
    { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入销售产品名称', trigger: 'blur' },
    { max: 400, message: '不能多于400个字符', trigger: 'blur' },
  ],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await CurrencyApi.getBasicCurrencies().then(res => {
    state.currencys = res.data;
  });
  await WorkStepApi.getBasicWorkSteps().then(res => {
    state.workSteps = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await refresh();
  await SalesSpuApi.detail(state.id).then(res => {
    state.form = res.data;
  });
  await AttachmentApi.getAttachments(AttachmentOwnerTypeEnum.SalesLens, state.id).then(res => {
    state.attachments = res.data;
  });
  await AttachmentApi.getAttachments(AttachmentOwnerTypeEnum.SalesLensMarking, state.id).then(res => {
    state.markingAttachments = res.data;
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await attributeFormRef.value.validate();
      state.form.attachmentIds = state.attachments?.map(item => item.id ?? 0);
      state.form.markingAttachmentIds = state.markingAttachments?.map(item => item.id ?? 0);
      if (!state.form.salesSpuAssignItems || state.form.salesSpuAssignItems.length <= 0) {
        window.$message?.error('请添加分配项!');
        return;
      }
      if (!state.form.id) {
        await SalesSpuApi.add(state.form).then(async () => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await SalesSpuApi.modify(state.form).then(async () => {
          window.$message?.success('保存成功!');
          await detail();
          state.action = ActionEnum.DETAIL;
        });
      }
      emitter.emit('sales-spu-change');
    }
  });
  refresh();
};
const showAddDetailForm = () => {
  detailFormRef.value.openDialog(state.form.productType);
};
const showEditDetailForm = () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择分配项!');
    return;
  }
  if ((form.value.uniqueValues.length ?? 0) > 1) {
    window.$message?.error('只能选择一个分配项!');
    return;
  }
  const row = state.form.salesSpuAssignItems?.find(x => `${x.spuId}|${x.warehouseId}` == form.value.uniqueValues[0]);
  detailFormRef.value.openDialog(state.form.productType, row);
};
const handleSaveDetail = async (model: BasicData.SalesSpuAssignItemResponse) => {
  if (!state.form.salesSpuAssignItems) state.form.salesSpuAssignItems = [];
  if (state.form.salesSpuAssignItems.indexOf(model) == -1) {
    if (state.form.salesSpuAssignItems.find(item => item.spuId == model.spuId && item.warehouseId == model.warehouseId)) {
      window.$message?.error('对应分配项已存在!');
      return;
    }
    state.form.salesSpuAssignItems.push(model);
  }
  form.value.uniqueValues = [];
  detailFormRef.value.closeDialog();
};
const handleRemoveDetail = async () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择分配项!');
    return;
  }
  form.value.uniqueValues.forEach(key => {
    let index = state.form.salesSpuAssignItems?.findIndex(item => `${item.spuId}|${item.warehouseId}` == key) ?? -1;
    if (index != -1) {
      state.form.salesSpuAssignItems?.splice(index, 1);
    }
  });
};
/** 已添加的分配项产品，作为路线绑定的产品候选 */
const routingSpus = computed(() =>
  (state.form.salesSpuAssignItems ?? [])
    .filter(x => x.spuId != null)
    .map(x => ({ id: x.spuId as number, code: x.spuCode ?? '', name: x.spuName ?? '' }))
);
const showAddRoutingForm = () => {
  if (!state.form.salesSpuAssignItems || state.form.salesSpuAssignItems.length <= 0) {
    window.$message?.error('请先添加分配项!');
    return;
  }
  routingFormRef.value.openDialog(routingSpus.value);
};
const showEditRoutingForm = () => {
  if (routingSelection.uniqueValues.length <= 0) {
    window.$message?.error('请选择产品路线!');
    return;
  }
  if (routingSelection.uniqueValues.length > 1) {
    window.$message?.error('只能选择一个产品路线!');
    return;
  }
  const row = state.form.salesSpuRoutings?.find(x => x.id == routingSelection.uniqueValues[0]);
  routingFormRef.value.openDialog(routingSpus.value, row);
};
const handleSaveRouting = async (model: BasicData.SalesSpuRoutingResponse) => {
  if (!state.form.salesSpuRoutings) state.form.salesSpuRoutings = [];
  if (state.form.salesSpuRoutings.indexOf(model) == -1) {
    if (state.form.salesSpuRoutings.find(item => item.spuId == model.spuId)) {
      window.$message?.error('该产品已绑定工艺路线!');
      return;
    }
    state.form.salesSpuRoutings.push(model);
  }
  routingSelection.uniqueValues = [];
  routingFormRef.value.closeDialog();
};
const handleRemoveRouting = async () => {
  if (routingSelection.uniqueValues.length <= 0) {
    window.$message?.error('请选择产品路线!');
    return;
  }
  routingSelection.uniqueValues.forEach(key => {
    let index = state.form.salesSpuRoutings?.findIndex(item => item.id == key) ?? -1;
    if (index != -1) {
      state.form.salesSpuRoutings?.splice(index, 1);
    }
  });
  routingSelection.uniqueValues = [];
};
const handleImgUpload = (options: { file: UploadFileInfo }) => {
  if (options.file.status == 'removed') {
    state.attachments = state.attachments?.filter(x => x.fileName != options.file.name);
    return;
  }
  const params: Attachment.AttachmentUploadRequest = { file: options.file.file ?? undefined, ownerId: undefined, ownerType: AttachmentOwnerTypeEnum.SalesLens };

  AttachmentApi.upload(params).then(res => {
    if (!state.attachments) state.attachments = [];
    state.attachments.push(res.data);
  });
};
const handleMarkingImgUpload = (options: { file: UploadFileInfo }) => {
  if (options.file.status == 'removed') {
    state.markingAttachments = state.markingAttachments?.filter(x => x.fileName != options.file.name);
    return;
  }
  const params: Attachment.AttachmentUploadRequest = { file: options.file.file ?? undefined, ownerId: undefined, ownerType: AttachmentOwnerTypeEnum.SalesLensMarking };

  AttachmentApi.upload(params).then(res => {
    if (!state.markingAttachments) state.markingAttachments = [];
    state.markingAttachments.push(res.data);
  });
};
const files = computed(() => {
  return state.attachments?.map(item => {
    return { name: item.fileName, url: `${attachmentUrl}${item.savePath}`, status: 'finished' } as UploadFileInfo;
  });
});
const markingFiles = computed(() => {
  return state.markingAttachments?.map(item => {
    return { name: item.fileName, url: `${attachmentUrl}${item.savePath}`, status: 'finished' } as UploadFileInfo;
  });
});
const hasPermission = computed(() => {
  if ((authStore.userInfo.roleIds?.indexOf(1) ?? -1) != -1 || (authStore.userInfo.roles?.map(x => x.name)?.indexOf('香港财务部') ?? -1) != -1) {
    return true;
  }
  return false;
});
onMounted(async () => {
  await init();
  await detail();
});
</script>

<template>
  <q-view isScroll>
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.SalesSpu.System_SalesSpu_Modify, license.SalesSpu.System_SalesSpu_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.SalesSpu.System_SalesSpu_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="公司" path="companyId">
            <q-select
              :options="state.companies"
              v-model:value="state.form.companyId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.CompanyResponse) => `${option.code}(${option.name})`"
              :disabled="state.form.id ? true : false"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入销售产品代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入销售产品名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="销售产品描述" path="description">
            <n-input v-model:value="state.form.description" placeholder="请输入销售产品描述" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="批量订单包装信息" path="bulkOrderPacketInfo">
            <n-input v-model:value="state.form.bulkOrderPacketInfo" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="散镜订单包装信息" path="retailOrderPacketInfo">
            <n-input v-model:value="state.form.retailOrderPacketInfo" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="hasPermission">
          <n-form-item label="价格" path="price">
            <n-input-number v-model:value="state.form.price" placeholder="请输入价格" :precision="2" :step="0.1" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="币种代码">
            <n-input placeholder="" disabled :value="state.form.currencyCode" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="工序" path="workStepIds">
            <q-select multiple v-model:value="state.form.workStepIds" :options="state.workSteps" label-field="code" value-field="id" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="镜袋图片">
            <n-upload :file-list="files" list-type="image-card" @change="handleImgUpload" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="打唛图片">
            <n-upload :max="1" :file-list="markingFiles" list-type="image-card" @change="handleMarkingImgUpload" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <q-attribute-form
      ref="attributeFormRef"
      :attributes="state.attributes.filter(x => x.scope == AttributeScopeEnum.SalesSpu && x.productType == state.form.productType)"
      v-model:value="state.form.attributes"
      :disabled="state.action == ActionEnum.DETAIL"
    ></q-attribute-form>
    <n-grid :x-gap="10">
      <n-gi :span="24">
        <n-form-item :show-label="false">
          <q-table :data="state.form.salesSpuAssignItems" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :flex-height="false">
            <template #buttons>
              <q-button type="primary" icon="fluent-apps-add-in-24-regular" @click="showAddDetailForm" :disabled="state.action == ActionEnum.DETAIL">添加分配项</q-button>
              <q-button type="warning" icon="fluent-draw-shape-24-regular" @click="showEditDetailForm" :disabled="state.action == ActionEnum.DETAIL">修改分配项</q-button>
              <n-popconfirm @positive-click="handleRemoveDetail()">
                <template #trigger>
                  <q-button type="danger" icon="fluent-delete-28-regular" :disabled="state.action == ActionEnum.DETAIL">删除分配项</q-button>
                </template>
                {{ '是否删除分配项?' }}
              </n-popconfirm>
            </template>
          </q-table>
        </n-form-item>
      </n-gi>
    </n-grid>
    <detail-form ref="detailFormRef" @save-detail="handleSaveDetail"></detail-form>
    <n-grid :x-gap="10">
      <n-gi :span="24">
        <n-form-item :show-label="false">
          <q-table :data="state.form.salesSpuRoutings" :columns="routingColumns" :flex-height="false" v-model:checked-row-keys="routingSelection.uniqueValues" :row-key="row => row.id ?? 0">
            <template #buttons>
              <q-button type="primary" icon="fluent-apps-add-in-24-regular" @click="showAddRoutingForm" :disabled="state.action == ActionEnum.DETAIL">添加路线</q-button>
              <q-button type="warning" icon="fluent-draw-shape-24-regular" @click="showEditRoutingForm" :disabled="state.action == ActionEnum.DETAIL">修改路线</q-button>
              <n-popconfirm @positive-click="handleRemoveRouting()">
                <template #trigger>
                  <q-button type="danger" icon="fluent-delete-28-regular" :disabled="state.action == ActionEnum.DETAIL">删除路线</q-button>
                </template>
                {{ '是否删除产品路线?' }}
              </n-popconfirm>
            </template>
          </q-table>
        </n-form-item>
      </n-gi>
    </n-grid>
    <routing-form ref="routingFormRef" @save-routing="handleSaveRouting"></routing-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
