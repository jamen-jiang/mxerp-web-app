<script lang="tsx" setup>
import ContactForm from './components/contact-form.vue';
import { ActionEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules } from 'naive-ui';
import { useEnumStore, useTabStore } from '@/store/modules';
import CompanyApi from '@/api/company';
import { $t } from '@/locales';
import CurrencyApi from '@/api/currency';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'CompanyDetail' });
const enumStore = useEnumStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: {} as BasicData.CompanyResponse,
    companyRegionDict: enumStore.getItems('CompanyRegionEnum'),
    companyGroupDict: enumStore.getItems('CompanyGroupEnum'),
    currencies: [] as Array<BasicData.CurrencyResponse>,
    companies: [] as Array<BasicData.CompanyResponse>,
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<BasicData.CompanyContactResponse, Base.PageRequest>({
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
const companyContactFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  region: [{ required: true, message: '请选择区域', trigger: 'change' }],
  code: [
    { required: true, message: '请输入代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  shortName: [{ max: 100, message: '不能多于100个字符', trigger: 'blur' }],
  numberCode: [{ max: 50, message: '不能多于50个字符', trigger: 'blur' }],
  telephone: [{ max: 100, message: '不能多于100个字符', trigger: 'blur' }],
  fax: [{ max: 100, message: '不能多于100个字符', trigger: 'blur' }],
  currencyId: [{ type: 'number', required: true, message: '请选择币种', trigger: 'change' }],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await CurrencyApi.getBasicCurrencies().then(res => {
    state.currencies = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await CompanyApi.detail(state.id).then(res => {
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
        await CompanyApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await CompanyApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
          state.action = ActionEnum.DETAIL;
        });
      }
      emitter.emit('company-change');
    }
  });
};
const showAddContactForm = () => {
  companyContactFormRef.value.openDialog();
};
const showEditContactForm = () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择联系人!');
    return;
  }
  if ((form.value.uniqueValues.length ?? 0) > 1) {
    window.$message?.error('只能选择一个联系人!');
    return;
  }
  const row = state.form.companyContacts?.find(x => x.name == form.value.uniqueValues[0]);
  companyContactFormRef.value.openDialog(row);
};
const handleSaveContact = async (model: BasicData.CompanyContactResponse) => {
  if (!state.form.companyContacts) state.form.companyContacts = [];
  if (state.form.companyContacts.indexOf(model) == -1) {
    if (state.form.companyContacts.find(item => item.name == model.name)) {
      window.$message?.error('对应联系人已存在!');
      return;
    }
    state.form.companyContacts.push(model);
  }
  form.value.uniqueValues = [];
  companyContactFormRef.value.closeDialog();
};
const handleRemoveContact = async () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择联系人!');
    return;
  }
  form.value.uniqueValues.forEach(key => {
    let index = state.form.companyContacts?.findIndex(item => item.name == key) ?? -1;
    if (index != -1) {
      state.form.companyContacts?.splice(index, 1);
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
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.Company.System_Company_Add, license.Company.System_Company_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Company.System_Company_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-form-item-gi :span="6" label="区域" path="region">
          <q-select v-model:value="state.form.region" :options="state.companyRegionDict" :render-label="(option: Base.ComboBoxItem) => $t(`CompanyRegionEnum.${option.value}`)" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="组别" path="group">
          <q-select v-model:value="state.form.group" :options="state.companyGroupDict" :render-label="(option: Base.ComboBoxItem) => $t(`CompanyGroupEnum.${option.value}`)" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="代码" path="code">
          <n-input v-model:value="state.form.code" placeholder="请输入代码" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="名称" path="name">
          <n-input v-model:value="state.form.name" placeholder="请输入名称" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="简称" path="shortName">
          <n-input v-model:value="state.form.shortName" placeholder="请输入简称" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="数字代码" path="numberCode">
          <n-input v-model:value="state.form.numberCode" placeholder="请输入数字代码" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="电话号码" path="telephone">
          <n-input v-model:value="state.form.telephone" placeholder="请输入电话号码" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="传真" path="fax">
          <n-input v-model:value="state.form.fax" placeholder="请输入传真" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="邮箱" path="email">
          <n-input v-model:value="state.form.email" placeholder="请输入邮箱" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="地区代码" path="areaCode">
          <n-input v-model:value="state.form.areaCode" placeholder="请输入地区代码" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="邮政编码" path="postCode">
          <n-input v-model:value="state.form.postCode" placeholder="请输入邮政编码" />
        </n-form-item-gi>
        <n-form-item-gi :span="6" label="币种" path="currencyId">
          <q-select
            :options="state.currencies"
            v-model:value="state.form.currencyId"
            value-field="id"
            label-field="code"
            :render-label="(option: BasicData.CurrencyResponse) => `${option.code}(${option.name})`"
          />
        </n-form-item-gi>
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10">
        <n-form-item-gi :span="12" label="地址" path="address">
          <n-input v-model:value="state.form.address" />
        </n-form-item-gi>
        <n-form-item-gi :span="12" label="账户地址" path="billingAddress">
          <n-input v-model:value="state.form.billingAddress" placeholder="请输入账户地址" />
        </n-form-item-gi>
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10">
        <n-form-item-gi :span="6" label="排序" path="sort">
          <n-input-number v-model:value="state.form.sort" :min="0" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="备注" path="remark">
          <n-input v-model:value="state.form.remark" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" :show-label="false">
          <q-table :data="state.form.companyContacts" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :height="500">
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
    <ContactForm ref="companyContactFormRef" @save="handleSaveContact"></ContactForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
