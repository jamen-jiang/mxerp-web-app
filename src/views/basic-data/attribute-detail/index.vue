<script lang="tsx" setup>
import ItemForm from './components/item-form.vue';
import ValidateRuleForm from './components/validate-rule-form.vue';
import { ActionEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore, useEnumStore, useTabStore } from '@/store/modules';
import AttributeApi from '@/api/attribute';
import { $t } from '@/locales';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'AttributeDetail' });
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: { productType: route.query.productType } as BasicData.AttributeResponse,
    attributeScopeDict: enumStore.getItems('AttributeScopeEnum'),
    dataTypeDict: enumStore.getItems('DataTypeEnum'),
    inputTypeDict: enumStore.getItems('InputTypeEnum'),
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const itemTable = reactive(
  useTable<BasicData.AttributeItemResponse, Base.PageRequest>({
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
  useTable<BasicData.AttributeValidateRuleResponse, Base.PageRequest>({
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
  scope: [{ required: true, message: '请选择范围', trigger: 'change' }],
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
  await AttributeApi.detail(state.id).then(res => {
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
        await AttributeApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await AttributeApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
          state.action = ActionEnum.DETAIL;
        });
      }
      emitter.emit('attribute-change');
    }
  });
};
const showAddItemForm = () => {
  itemFormRef.value.openDialog();
};
const showEditItemForm = () => {
  if ((itemTable.form.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择属性项!');
    return;
  }
  if ((itemTable.form.uniqueValues.length ?? 0) > 1) {
    window.$message?.error('只能选择一个属性项!');
    return;
  }
  const row = state.form.attributeItems?.find(x => x.value == itemTable.form.uniqueValues[0]);
  itemFormRef.value.openDialog(row);
};
const handleSaveItem = async (model: BasicData.AttributeItemResponse) => {
  if (!state.form.attributeItems) state.form.attributeItems = [];
  if (state.form.attributeItems.indexOf(model) == -1) {
    if (state.form.attributeItems.find(item => item.value == model.value)) {
      window.$message?.error('对应属性项已存在!');
      return;
    }
    state.form.attributeItems.push(model);
  }
  itemTable.form.uniqueValues = [];
  itemFormRef.value.closeDialog();
};
const handleRemoveItem = async () => {
  if ((itemTable.form.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择属性项!');
    return;
  }
  itemTable.form.uniqueValues.forEach(key => {
    let index = state.form.attributeItems?.findIndex(item => item.value == key) ?? -1;
    if (index != -1) {
      state.form.attributeItems?.splice(index, 1);
    }
  });
};
const showAddValidateRuleForm = () => {
  validateRuleFormRef.value.openDialog();
};
const showEditValidateRuleForm = () => {
  if ((validateRuleTable.form.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择校验规则!');
    return;
  }
  if ((validateRuleTable.form.uniqueValues.length ?? 0) > 1) {
    window.$message?.error('只能选择一个校验规则!');
    return;
  }
  const row = state.form.attributeValidateRules?.find(x => x.expression == validateRuleTable.form.uniqueValues[0]);
  validateRuleFormRef.value.openDialog(row);
};
const handleSaveValidateRule = async (model: BasicData.AttributeValidateRuleResponse) => {
  if (!state.form.attributeValidateRules) state.form.attributeValidateRules = [];
  if (state.form.attributeValidateRules.indexOf(model) == -1) {
    if (state.form.attributeValidateRules.find(item => item.expression == model.expression)) {
      window.$message?.error('对应校验规则已存在!');
      return;
    }
    state.form.attributeValidateRules.push(model);
  }
  validateRuleTable.form.uniqueValues = [];
  validateRuleFormRef.value.closeDialog();
};
const handleRemoveValidateRule = async () => {
  if ((validateRuleTable.form.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择校验规则!');
    return;
  }
  validateRuleTable.form.uniqueValues.forEach(expression => {
    let index = state.form.attributeValidateRules?.findIndex(item => item.expression == expression) ?? -1;
    if (index != -1) {
      state.form.attributeValidateRules?.splice(index, 1);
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
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.Attribute.System_Attribute_Add, license.Attribute.System_Attribute_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Attribute.System_Attribute_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="范围" path="scope">
            <q-select
              v-model:value="state.form.scope"
              :options="state.attributeScopeDict"
              :render-label="(option: Base.ComboBoxItem) => $t(`AttributeScopeEnum.${option.value}`)"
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
          <n-form-item label="是否关键属性" path="isKey">
            <q-switch v-model:value="state.form.isKey" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="是否必填" path="isRequired">
            <q-switch v-model:value="state.form.isRequired" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="是否用于筛选" path="isFilter">
            <q-switch v-model:value="state.form.isFilter" />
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
            <q-table :data="state.form.attributeItems" :columns="itemTable.tableColumns" :row-key="itemTable.rowKey" v-model:checked-row-keys="itemTable.form.uniqueValues" :height="500">
              <template #buttons>
                <q-button
                  type="primary"
                  icon="fluent-apps-add-in-24-regular"
                  @click="showAddItemForm"
                  :licenses="[license.Attribute.System_Attribute_Add, license.Attribute.System_Attribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  添加项
                </q-button>
                <q-button
                  type="warning"
                  icon="fluent-draw-shape-24-regular"
                  @click="showEditItemForm"
                  :licenses="[license.Attribute.System_Attribute_Add, license.Attribute.System_Attribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  修改项
                </q-button>
                <n-popconfirm @positive-click="handleRemoveItem()">
                  <template #trigger>
                    <q-button
                      type="danger"
                      icon="fluent-delete-28-regular"
                      :licenses="[license.Attribute.System_Attribute_Add, license.Attribute.System_Attribute_Modify]"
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
              :data="state.form.attributeValidateRules"
              :columns="validateRuleTable.tableColumns"
              :row-key="validateRuleTable.rowKey"
              v-model:checked-row-keys="validateRuleTable.form.uniqueValues"
              :height="500"
            >
              <template #buttons>
                <q-button
                  type="primary"
                  icon="fluent-apps-add-in-24-regular"
                  @click="showAddValidateRuleForm"
                  :licenses="[license.Attribute.System_Attribute_Add, license.Attribute.System_Attribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  添加校验规则
                </q-button>
                <q-button
                  type="warning"
                  icon="fluent-draw-shape-24-regular"
                  @click="showEditValidateRuleForm"
                  :licenses="[license.Attribute.System_Attribute_Add, license.Attribute.System_Attribute_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  修改校验规则
                </q-button>
                <n-popconfirm @positive-click="handleRemoveValidateRule()">
                  <template #trigger>
                    <q-button
                      type="danger"
                      icon="fluent-delete-28-regular"
                      :licenses="[license.Attribute.System_Attribute_Add, license.Attribute.System_Attribute_Modify]"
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
