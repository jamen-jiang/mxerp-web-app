<script setup lang="ts">
import { InputTypeEnum } from '@/enums';
import { specAttributeSearchFormItemProps } from '../types';
const props = defineProps(specAttributeSearchFormItemProps);
const emits = defineEmits(['update:formItem']);
const updateValue = (field: any, value: any) => {
  emits('update:formItem', field, value);
};
const toOptions = (attribute: BasicData.SpecAttributeDto) => {
  return [...(attribute.specAttributeItems ?? [])]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map(item => ({
      label: item.name!,
      value: item.value!,
    }));
};
</script>
<template>
  <n-form-item :key="attribute.code!" :path="String(attribute.code)" :label="attribute.name!">
    <!-- 数字输入框 -->
    <n-input-number
      v-if="attribute.inputType === InputTypeEnum.Number"
      v-model:value="record[schema.field as string][attribute.code!]"
      :placeholder="`请输入${attribute.name}`"
      clearable
      @update:value="updateValue(schema.field, record[schema.field as string])"
    />

    <!-- 下拉选择（单选/多选） -->
    <n-select
      v-else-if="attribute.inputType === InputTypeEnum.Select || attribute.inputType === InputTypeEnum.MultiSelect"
      v-model:value="record[schema.field as string][attribute.code!]"
      :options="toOptions(attribute)"
      value-field="value"
      label-field="label"
      :render-label="(option: any) => `${option.value}(${option.label})`"
      :multiple="attribute.inputType === InputTypeEnum.MultiSelect"
      :placeholder="`请选择${attribute.name}`"
      clearable
      filterable
      @update:value="updateValue(schema.field, record[schema.field as string])"
    />

    <!-- 文本输入框 -->
    <n-input
      v-else
      v-model:value="record[schema.field as string][attribute.code!]"
      clearable
      :placeholder="`请输入${attribute.name}`"
      @update:value="updateValue(schema.field, record[schema.field as string])"
    />
  </n-form-item>
</template>

<style scoped></style>
