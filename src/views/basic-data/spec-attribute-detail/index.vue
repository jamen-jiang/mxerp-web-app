<script lang="tsx" setup>
import ItemForm from './components/item-form.vue';
import ValidateRuleForm from './components/validate-rule-form.vue';
import { ActionEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore, useEnumStore, useTabStore } from '@/store/modules';
import SpecAttributeApi from '@/api/spec-attribute';
import { $t } from '@/locales';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'SpecAttributeDetail' });
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: {} as BasicData.SpecAttributeDto,
    productTypeDict: enumStore.getItems('ProductTypeEnum'),
    dataTypeDict: enumStore.getItems('DataTypeEnum'),
    inputTypeDict: enumStore.getItems('InputTypeEnum'),
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const itemTable = reactive(
  useTable<BasicData.SpecAttributeItemDto, Base.PagedResultRequestDto>({
    rowKey: row => row.value ?? '',
    tableColumns: [
      {
        type: 'selection',
        width: 30,
        fixed: 'left',
      },
      {
        key: 'value',
        title: '值',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        fixed: 'left',
      },
      {
        key: 'name',
        title: '名称',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
      },
      {
        key: 'sort',
        title: '排序',
        width: 100,
        align: 'center',
      },
      {
        key: 'isDefault',
        title: '是否默认',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        render: row => {
          return <QSwitch value={row.isDefault} disabled />;
        },
      },
    ],
  })
);
const validateRuleTable = reactive(
  useTable<BasicData.SpecAttributeValidateRuleDto, Base.PagedResultRequestDto>({
    rowKey: row => row.expression ?? '',
    tableColumns: [
      {
        type: 'selection',
        width: 30,
        fixed: 'left',
      },
      {
        key: 'expression',
        title: '表达式',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        fixed: 'left',
      },
      {
        key: 'errorMessage',
        title: '错误提示',
        width: 200,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
      },
      {
        key: 'sort',
        title: '排序',
        width: 100,
        align: 'center',
      },
    ],
  })
);
const itemFormRef = ref();
const validateRuleFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  productType: [{ required: true, message: '请选择产品类型', trigger: 'change' }],
  code: [
    { required: true, message: '请输入代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  dataType: [{ required: true, message: '请选择数据类型', trigger: 'change' }],
  inputType: [{ required: true, message: '请选择输入类型', trigger: 'change' }],
});
/** 加载基础数据,字典等 */
const init = async () => {
  // await SupplierApi.getBasicSuppliers().then(res => {
  //   state.suppliers = res.data;
  // });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await SpecAttributeApi.detail(state.id).then(res => {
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
        await SpecAttributeApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await SpecAttributeApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
          state.action = ActionEnum.DETAIL;
        });
      }
      emitter.emit('spec-attribute-change');
    }
  });
};
const showAddItemForm = () => {
  itemFormRef.value.openDialog();
};
const showEditItemForm = () => {
  if ((itemTable.form.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择属性项!');
    return;
  }
  if ((itemTable.form.uniqueKeys.length ?? 0) > 1) {
    window.$message?.error('只能选择一个属性项!');
    return;
  }
  const row = state.form.specAttributeItems?.find(x => x.value == itemTable.form.uniqueKeys[0]);
  itemFormRef.value.openDialog(row);
};
const handleSaveItem = async (model: BasicData.SpecAttributeItemDto) => {
  if (!state.form.specAttributeItems) state.form.specAttributeItems = [];
  if (state.form.specAttributeItems.indexOf(model) == -1) {
    if (state.form.specAttributeItems.find(item => item.value == model.value)) {
      window.$message?.error('对应属性项已存在!');
      return;
    }
    state.form.specAttributeItems.push(model);
  }
  itemTable.form.uniqueKeys = [];
  itemFormRef.value.closeDialog();
};
const handleRemoveItem = async () => {
  if ((itemTable.form.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择属性项!');
    return;
  }
  itemTable.form.uniqueKeys.forEach(key => {
    let index = state.form.specAttributeItems?.findIndex(item => item.value == key) ?? -1;
    if (index != -1) {
      state.form.specAttributeItems?.splice(index, 1);
    }
  });
};
const showAddValidateRuleForm = () => {
  validateRuleFormRef.value.openDialog();
};
const showEditValidateRuleForm = () => {
  if ((validateRuleTable.form.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择校验规则!');
    return;
  }
  if ((validateRuleTable.form.uniqueKeys.length ?? 0) > 1) {
    window.$message?.error('只能选择一个校验规则!');
    return;
  }
  const row = state.form.specAttributeValidateRules?.find(x => x.expression == validateRuleTable.form.uniqueKeys[0]);
  validateRuleFormRef.value.openDialog(row);
};
const handleSaveValidateRule = async (model: BasicData.SpecAttributeValidateRuleDto) => {
  if (!state.form.specAttributeValidateRules) state.form.specAttributeValidateRules = [];
  if (state.form.specAttributeValidateRules.indexOf(model) == -1) {
    if (state.form.specAttributeValidateRules.find(item => item.expression == model.expression)) {
      window.$message?.error('对应校验规则已存在!');
      return;
    }
    state.form.specAttributeValidateRules.push(model);
  }
  validateRuleTable.form.uniqueKeys = [];
  validateRuleFormRef.value.closeDialog();
};
const handleRemoveValidateRule = async () => {
  if ((validateRuleTable.form.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择校验规则!');
    return;
  }
  validateRuleTable.form.uniqueKeys.forEach(expression => {
    let index = state.form.specAttributeValidateRules?.findIndex(item => item.expression == expression) ?? -1;
    if (index != -1) {
      state.form.specAttributeValidateRules?.splice(index, 1);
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
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.SpecAttribute.System_SpecAttribute_Add, license.SpecAttribute.System_SpecAttribute_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.SpecAttribute.System_SpecAttribute_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="范围" path="productType">
            <q-select
              v-model:value="state.form.productType"
              :options="state.productTypeDict"
              :render-label="(option: Base.ComboBoxItem) => $t(`ProductTypeEnum.${option.value}`)"
              :disabled="state.form.id ? true : false"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入代码" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="输入类型" path="inputType">
            <q-select v-model:value="state.form.inputType" :options="state.inputTypeDict" :render-label="(option: Base.ComboBoxItem) => $t(`InputTypeEnum.${option.value}`)" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="数据类型" path="dataType">
            <q-select
              v-model:value="state.form.dataType"
              :options="state.dataTypeDict"
              :render-label="(option: Base.ComboBoxItem) => $t(`DataTypeEnum.${option.value}`)"
              :disabled="state.form.id ? true : false"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="排序" path="sort">
            <n-input-number v-model:value="state.form.sort" :min="0" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item :show-label="false">
            <q-table :data="state.form.specAttributeItems" :columns="itemTable.tableColumns" :row-key="itemTable.rowKey" v-model:checked-row-keys="itemTable.form.uniqueKeys" :height="500">
              <template #buttons>
                <q-button
                  type="primary"
                  icon="fluent-apps-add-in-24-regular"
                  @click="showAddItemForm"
                  :licenses="[license.SpecAttribute.System_SpecAttribute_Add, license.SpecAttribute.System_SpecAttribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  添加项
                </q-button>
                <q-button
                  type="warning"
                  icon="fluent-draw-shape-24-regular"
                  @click="showEditItemForm"
                  :licenses="[license.SpecAttribute.System_SpecAttribute_Add, license.SpecAttribute.System_SpecAttribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  修改项
                </q-button>
                <n-popconfirm @positive-click="handleRemoveItem()">
                  <template #trigger>
                    <q-button
                      type="danger"
                      icon="fluent-delete-28-regular"
                      :licenses="[license.SpecAttribute.System_SpecAttribute_Add, license.SpecAttribute.System_SpecAttribute_Modify]"
                      :disabled="state.action == ActionEnum.DETAIL"
                    >
                      删除项
                    </q-button>
                  </template>
                  {{ '是否删除项?' }}
                </n-popconfirm>
              </template>
            </q-table>
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item :show-label="false">
            <q-table
              :data="state.form.specAttributeValidateRules"
              :columns="validateRuleTable.tableColumns"
              :row-key="validateRuleTable.rowKey"
              v-model:checked-row-keys="validateRuleTable.form.uniqueKeys"
              :height="500"
            >
              <template #buttons>
                <q-button
                  type="primary"
                  icon="fluent-apps-add-in-24-regular"
                  @click="showAddValidateRuleForm"
                  :licenses="[license.SpecAttribute.System_SpecAttribute_Add, license.SpecAttribute.System_SpecAttribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  添加校验规则
                </q-button>
                <q-button
                  type="warning"
                  icon="fluent-draw-shape-24-regular"
                  @click="showEditValidateRuleForm"
                  :licenses="[license.SpecAttribute.System_SpecAttribute_Add, license.SpecAttribute.System_SpecAttribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  修改校验规则
                </q-button>
                <n-popconfirm @positive-click="handleRemoveValidateRule()">
                  <template #trigger>
                    <q-button
                      type="danger"
                      icon="fluent-delete-28-regular"
                      :licenses="[license.SpecAttribute.System_SpecAttribute_Add, license.SpecAttribute.System_SpecAttribute_Modify]"
                      :disabled="state.action == ActionEnum.DETAIL"
                    >
                      删除校验规则
                    </q-button>
                  </template>
                  {{ '是否删除校验规则?' }}
                </n-popconfirm>
              </template>
            </q-table>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <item-form ref="itemFormRef" @save="handleSaveItem"></item-form>
    <validate-rule-form ref="validateRuleFormRef" @save="handleSaveValidateRule"></validate-rule-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
