<script lang="tsx" setup>
import CompanyApi from '@/api/company.js';
import CurrencyApi from '@/api/currency';
import CustomerGroupApi from '@/api/customer-group.js';
import StoreApi from '@/api/store';
import { license } from '@/constants/license';
import { ActionEnum } from '@/enums';
import { $t } from '@/locales';
import { useEnumStore, useTabStore } from '@/store/modules';
import { emitter } from '@/utils/event-bus';
import { FormInst, FormRules } from 'naive-ui';
import { useRoute } from 'vue-router';
import ContactForm from './components/contact-form.vue';
defineOptions({ name: 'StoreDetail' });
const enumStore = useEnumStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: {} as BasicData.StoreDto,
    currencies: [] as Array<BasicData.CurrencyDto>,
    companies: [] as Array<BasicData.StoreDto>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.StoreContactDto, Base.PagedResultRequestDto>({
  rowKey: row => row.name ?? '',
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      key: 'name',
      title: '姓名',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'companyCode',
      title: '公司代码',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.companyCode,
    },
    {
      key: 'companyName',
      title: '公司名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.companyName,
    },
    {
      key: 'telephone',
      title: '电话',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'area',
      title: '地区',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'address',
      title: '地址',
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
  ],
});
const storeContactFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  companyId: [{ type: 'number', required: true, message: '请选择公司', trigger: 'change' }],
  code: [
    { required: true, message: '请输入门店代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入门店名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await CurrencyApi.getBasicCurrencies().then(res => {
    state.currencies = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await StoreApi.detail(state.id).then(res => {
    state.form = res.data;
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (!state.form.id) {
        await StoreApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await StoreApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
          state.action = ActionEnum.DETAIL;
        });
      }
      emitter.emit('store-change');
    }
  });
};
const showAddContactForm = () => {
  storeContactFormRef.value.openDialog();
};
const showEditContactForm = () => {
  if ((form.value.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择联系人!');
    return;
  }
  if ((form.value.uniqueKeys.length ?? 0) > 1) {
    window.$message?.error('只能选择一个联系人!');
    return;
  }
  const row = state.form.storeContacts?.find(x => x.name == form.value.uniqueKeys[0]);
  storeContactFormRef.value.openDialog(row);
};
const handleSaveContact = async (model: BasicData.StoreContactDto) => {
  if (!state.form.storeContacts) state.form.storeContacts = [];
  if (state.form.storeContacts.indexOf(model) == -1) {
    if (state.form.storeContacts.find(item => item.name == model.name)) {
      window.$message?.error('对应联系人已存在!');
      return;
    }
    state.form.storeContacts.push(model);
  }
  form.value.uniqueKeys = [];
  storeContactFormRef.value.closeDialog();
};
const handleRemoveContact = async () => {
  if ((form.value.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择联系人!');
    return;
  }
  form.value.uniqueKeys.forEach(key => {
    let index = state.form.storeContacts?.findIndex(item => item.name == key) ?? -1;
    if (index != -1) {
      state.form.storeContacts?.splice(index, 1);
    }
  });
};
onMounted(async () => {
  await detail();
  await init();
});
</script>

<template>
  <q-view isScroll>
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.Store.System_Store_Add, license.Store.System_Store_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Store.System_Store_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="客户组" path="customerGroupId">
            <q-select
              :options="state.companies"
              v-model:value="state.form.customerGroupId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.CompanyDto) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="门店代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入门店代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="门店名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入门店名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="门店简称" path="shortName">
            <n-input v-model:value="state.form.shortName" placeholder="请输入门店简称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="门店编号" path="number">
            <n-input v-model:value="state.form.number" placeholder="请输入门店编号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="发票抬头" path="invoiceTitle">
            <n-input v-model:value="state.form.invoiceTitle" placeholder="请输入发票抬头" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="电话号码" path="telephone">
            <n-input v-model:value="state.form.telephone" placeholder="请输入电话号码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="传真" path="fax">
            <n-input v-model:value="state.form.fax" placeholder="请输入传真" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="邮箱" path="email">
            <n-input v-model:value="state.form.email" placeholder="请输入邮箱" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="区号代码" path="cityCode">
            <n-input v-model:value="state.form.cityCode" placeholder="请输入区号代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="区号名称" path="cityName">
            <n-input v-model:value="state.form.cityName" placeholder="请输入区号名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="地区代码" path="areaCode">
            <n-input v-model:value="state.form.areaCode" placeholder="请输入地区代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="邮政编码" path="postCode">
            <n-input v-model:value="state.form.postCode" placeholder="请输入邮政编码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="物流代码" path="logisticsCode">
            <n-input v-model:value="state.form.logisticsCode" placeholder="请输入物流代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="物流名称" path="logisticsName">
            <n-input v-model:value="state.form.logisticsName" placeholder="请输入物流名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="代表人" path="signer">
            <n-input v-model:value="state.form.signer" placeholder="请输入代表人" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="转换代码" path="convertCode">
            <n-input v-model:value="state.form.convertCode" placeholder="请输入转换代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="地址" path="address">
            <n-input v-model:value="state.form.address" placeholder="请输入地址" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="账户地址" path="billingAddress">
            <n-input v-model:value="state.form.billingAddress" placeholder="请输入账户地址" />
          </n-form-item>
        </n-gi>
        <n-form-item-gi :span="24" :show-label="false">
          <q-table :data="state.form.storeContacts" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueKeys" :height="500">
            <template #buttons>
              <q-button type="primary" icon="fluent-apps-add-in-24-regular" @click="showAddContactForm" :disabled="state.action == ActionEnum.DETAIL">添加联系人</q-button>
              <q-button type="warning" icon="fluent-draw-shape-24-regular" @click="showEditContactForm" :disabled="state.action == ActionEnum.DETAIL">修改联系人</q-button>
              <n-popconfirm @positive-click="handleRemoveContact()">
                <template #trigger>
                  <q-button type="danger" icon="fluent-delete-28-regular" :disabled="state.action == ActionEnum.DETAIL">删除联系人</q-button>
                </template>
                {{ '是否删除联系人?' }}
              </n-popconfirm>
            </template>
          </q-table>
        </n-form-item-gi>
      </n-grid>
    </n-form>
    <ContactForm ref="storeContactFormRef" @save="handleSaveContact"></ContactForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
