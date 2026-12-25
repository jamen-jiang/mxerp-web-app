<script lang="ts" setup>
import { DataTypeEnum, InputTypeEnum } from '@/enums';
import { FormInst, FormItemRule } from 'naive-ui';
import { call } from 'naive-ui/es/_utils';
import { specAttributeFormProps } from './types';

defineOptions({ name: 'QSpecAttributeForm' });
const props = defineProps(specAttributeFormProps);

type SpecAttributeField = keyof BasicData.SpecAttributesDto;

const fieldByCode: Record<string, SpecAttributeField> = {
  sph: 'sph',
  cyl: 'cyl',
  eyetype: 'eyeType',
  diameter: 'diameter',
  base: 'base',
  add: 'add',
};

const getFieldName = (attribute: BasicData.SpecAttributeDto): SpecAttributeField | null => {
  return fieldByCode[(attribute.code ?? '').toLowerCase()] ?? null;
};

// 表单数据
const formData = reactive<Record<string, any>>({});

const getOptionValue = (attribute: BasicData.SpecAttributeDto, value: string | null | undefined): string | number => {
  if (attribute.dataType === DataTypeEnum.Integer || attribute.dataType === DataTypeEnum.Decimal) {
    const numberValue = Number(value);
    return Number.isNaN(numberValue) ? (value ?? '') : numberValue;
  }
  return value ?? '';
};

const getOptions = (attribute: BasicData.SpecAttributeDto) => {
  return [...(attribute.specAttributeItems ?? [])]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map(item => ({
      label: item.name ?? item.value ?? '',
      value: getOptionValue(attribute, item.value),
    }));
};

// ---------- 初始化 ----------
const initForm = () => {
  Object.keys(formData).forEach(key => delete formData[key]);
  const initial: Record<string, any> = {};
  props.attributes?.forEach(attribute => {
    const field = getFieldName(attribute);
    if (!field) return;
    const defaultValue = props.value ? props.value[field] : undefined;
    if (defaultValue !== undefined && defaultValue !== null) {
      initial[field] = defaultValue;
    } else {
      const defaultItem = [...(attribute.specAttributeItems ?? [])].filter(item => item.isDefault).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))[0];
      initial[field] = defaultItem ? getOptionValue(attribute, defaultItem.value) : null;
    }
  });
  Object.assign(formData, initial);
};

watch(
  () => props.attributes,
  () => initForm(),
  { immediate: true, deep: true }
);

// 监听外部变化，仅合并新值中存在的属性
watch(
  () => props.value,
  val => {
    if (val) {
      props.attributes?.forEach(attribute => {
        const field = getFieldName(attribute);
        if (field && val[field] !== undefined) {
          formData[field] = val[field];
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

const buildExpressionValues = (values: Record<string, any>) => {
  const expressionValues: Record<string, any> = { ...values };
  props.attributes?.forEach(attribute => {
    const field = getFieldName(attribute);
    if (field) {
      expressionValues[(attribute.code ?? '').toUpperCase()] = values[field];
    }
  });
  return expressionValues;
};

// 执行表达式验证
const evaluateExpression = (expr: string, values: Record<string, any>): boolean => {
  // 将 Contains 函数替换为 includes
  let jsExpr = expr.replace(/Contains\(/g, 'includes(');
  const expressionValues = buildExpressionValues(values);
  const keys = Object.keys(expressionValues);
  const vals = Object.values(expressionValues);
  try {
    const func = new Function(...keys, `return ${jsExpr}`);
    const result = func(...vals);
    return result === true;
  } catch (e) {
    console.error('表达式执行失败:', expr, e);
    return false;
  }
};

// ---------- 验证规则 ----------
const formRules = computed(() => {
  const rules: Record<string, FormItemRule | FormItemRule[]> = {};
  props.attributes?.forEach(attribute => {
    const field = getFieldName(attribute);
    if (!field) return;
    const fieldRules: FormItemRule[] = [];
    const trigger = attribute.inputType === InputTypeEnum.Select ? 'change' : 'blur';

    fieldRules.push({
      required: true,
      validator: (_rule, value) => {
        if (value === null || value === undefined) return false;
        if (Array.isArray(value)) return value.length > 0;
        if (typeof value === 'string') return value.trim() !== '';
        if (typeof value === 'number' && Number.isNaN(value)) return false;
        return true;
      },
      message: `${attribute.name}不能为空!`,
      trigger,
    });

    if (attribute.specAttributeValidateRules?.length) {
      const sortedRules = [...attribute.specAttributeValidateRules].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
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
    rules[field] = fieldRules.length === 1 ? fieldRules[0] : fieldRules;
  });
  return rules;
});

const formRef = ref<FormInst>();
const validate = async () => {
  return await formRef.value?.validate();
};
defineExpose({ validate });

const sortedAttributes = computed(() => {
  return [...(props.attributes ?? [])].filter(attribute => getFieldName(attribute) !== null).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
});
</script>

<template>
  <n-form ref="formRef" :model="formData" :rules="formRules" :disabled="disabled" v-if="sortedAttributes.length > 0">
    <n-grid :x-gap="10" :y-gap="10">
      <n-form-item-gi v-for="attribute in sortedAttributes" :key="attribute.code!" :span="6" :path="getFieldName(attribute) ?? ''" :label="attribute.name!">
        <n-input-number v-if="attribute.inputType === InputTypeEnum.Number" v-model:value="formData[getFieldName(attribute) ?? '']" :placeholder="`请输入${attribute.name}`" clearable />
        <n-select
          v-else-if="attribute.inputType === InputTypeEnum.Select"
          v-model:value="formData[getFieldName(attribute) ?? '']"
          :options="getOptions(attribute)"
          :placeholder="`请选择${attribute.name}`"
          :render-label="(option: any) => `${option.value}(${option.label})`"
          clearable
          filterable
        />
        <n-input v-else v-model:value="formData[getFieldName(attribute) ?? '']" :placeholder="`请输入${attribute.name}`" clearable />
      </n-form-item-gi>
    </n-grid>
  </n-form>
</template>

<style scoped></style>
