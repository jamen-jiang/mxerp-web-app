<script setup lang="ts">
import { InputTypeEnum } from '@/enums';
import { attributeFormProps } from './types';
import { FormInst, FormItemRule } from 'naive-ui';
import { call } from 'naive-ui/es/_utils';
const props = defineProps(attributeFormProps);
// 表单数据
const formData = reactive<Record<string, any>>({});
// 多选控件的选中value映射（手动维护，避免计算属性开销）
const selectedMap = reactive<Record<string, string[]>>({});
// ---------- 初始化 ----------
const initForm = () => {
  const initial: Record<string, any> = {};
  props.attributes?.forEach(attr => {
    const defaultValue = props.value ? props.value[attr.code!] : undefined;
    if (defaultValue !== undefined) {
      initial[attr.code!] = defaultValue;
    } else {
      // 根据默认项初始化
      const defaultItems = attr.attributeItems?.filter(i => i.isDefault);
      if (attr.inputType === InputTypeEnum.Select && defaultItems?.length) {
        initial[attr.code!] = defaultItems[0].id;
      } else if ((attr.inputType === InputTypeEnum.MultiSelect || attr.inputType === InputTypeEnum.Checkbox) && defaultItems?.length) {
        initial[attr.code!] = defaultItems.map(i => i.id);
      } else {
        initial[attr.code!] = null;
      }
    }
  });
  Object.assign(formData, initial);
};
initForm();
// 监听外部变化，仅合并新值中存在的属性
watch(
  () => props.value,
  val => {
    if (val) {
      props.attributes?.forEach(attr => {
        if (val[attr.code!] !== undefined) {
          formData[attr.code!] = val[attr.code!];
        }
      });
    }
  },
  { deep: true }
);

// 监听内部变化并触发事件
watch(
  formData,
  () => {
    emitChange();
  },
  { deep: true }
);

// 对外同步函数（实时通知父组件）
const emitChange = () => {
  const { onUpdateValue, 'onUpdate:value': _onUpdateValue } = props;
  if (onUpdateValue) {
    call(onUpdateValue, formData);
  }
  if (_onUpdateValue) {
    call(_onUpdateValue, formData);
  }
};

// ---------- 验证规则 ----------
const fomrRules = computed(() => {
  const rules: Record<string, FormItemRule | FormItemRule[]> = {};
  props.attributes?.forEach(attr => {
    const fieldRules: FormItemRule[] = [];
    // 根据输入类型设置触发器
    let trigger: string | string[];
    if (attr.inputType === InputTypeEnum.Select || attr.inputType === InputTypeEnum.MultiSelect || attr.inputType === InputTypeEnum.Checkbox) {
      trigger = 'change';
    } else {
      // 文本、数字等输入框使用 blur
      trigger = 'blur';
    }
    if (attr.isRequired && !props.disabled) {
      fieldRules.push({
        required: true,
        validator: (_rule, value) => {
          if (value === null || value === undefined) return false;
          if (Array.isArray(value)) return value.length > 0;
          if (typeof value === 'string') return value.trim() !== '';
          if (typeof value === 'number' && Number.isNaN(value)) return false;
          return true;
        },
        message: `${attr.name}不能为空!`,
        trigger,
      });
    }

    // 动态表达式规则
    if (attr.attributeValidateRules?.length) {
      const sortedRules = [...attr.attributeValidateRules].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
      sortedRules.forEach(rule => {
        fieldRules.push({
          validator: () => {
            const isValid = evaluateExpression(rule.expression ?? '', formData);
            return isValid ? true : new Error(rule.errorMessage ?? '');
          },
          trigger,
        });
      });
    }
    if (fieldRules.length) {
      rules[attr.code!] = fieldRules.length === 1 ? fieldRules[0] : fieldRules;
    }
  });
  return rules;
});

const formRef = ref<FormInst>();
const validate = async () => {
  return await formRef.value?.validate();
};
defineExpose({ validate });
const toOptions = (attribute: BasicData.AttributeResponse) => {
  return attribute.attributeItems
    ?.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map(item => ({
      label: item.name!,
      value: item.value!,
    }));
};

// 执行表达式验证
const evaluateExpression = (expr: string, values: Record<string, any>): boolean => {
  // 将 Contains 函数替换为 includes
  let jsExpr = expr.replace(/Contains\(/g, 'includes(');
  const keys = Object.keys(values);
  const vals = Object.values(values);
  try {
    const func = new Function(...keys, `return ${jsExpr}`);
    const result = func(...vals);
    return result === true;
  } catch (e) {
    console.error('表达式执行失败:', expr, e);
    return false;
  }
};
</script>

<template>
  <n-form ref="formRef" :model="formData" :rules="fomrRules" :disabled="disabled" v-if="attributes && attributes.length > 0">
    <n-grid :x-gap="10" :y-gap="10">
      <n-form-item-gi v-for="attribute in attributes.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))" :key="attribute.code!" :span="6" :path="String(attribute.code)" :label="attribute.name!">
        <!-- 文本输入框 -->
        <n-input v-if="attribute.inputType === InputTypeEnum.Text" v-model:value="formData[attribute.code!]" clearable :placeholder="`请输入${attribute.name}`" />

        <!-- 数字输入框 -->
        <n-input-number v-else-if="attribute.inputType === InputTypeEnum.Number" v-model:value="formData[attribute.code!]" :placeholder="`请输入${attribute.name}`" clearable />

        <!-- 日期选择框
        <n-date-picker v-else-if="attribute.inputType === InputTypeEnum.DateTime" v-model:value="formData[attribute.code!]" :placeholder="`请选择${attribute.name}`" clearable /> -->

        <!-- 下拉选择（单选/多选） -->
        <n-select
          v-else-if="attribute.inputType === InputTypeEnum.Select || attribute.inputType === InputTypeEnum.MultiSelect"
          v-model:value="formData[attribute.code!]"
          :options="toOptions(attribute)"
          value-field="value"
          label-field="label"
          :render-label="(option: any) => `${option.value}(${option.label})`"
          :multiple="attribute.inputType === InputTypeEnum.MultiSelect"
          :placeholder="`请选择${attribute.name}`"
          clearable
          filterable
        />

        <!-- 复选框组 -->
        <n-checkbox-group v-else-if="attribute.inputType === InputTypeEnum.Checkbox" v-model:value="formData[attribute.code!]">
          <n-space>
            <n-checkbox v-for="item in attribute.attributeItems" :key="item.value!" :value="item.value!" :label="item.name!" />
          </n-space>
        </n-checkbox-group>

        <!-- <QRadio v-if="attribute?.inputType == InputTypeEnum.Radio" :value="formData[attribute.code!]?.items[0]?.attributeItemValue" @update:value="updateValue"></QRadio> -->
      </n-form-item-gi>
    </n-grid>
  </n-form>
</template>

<style scoped></style>
