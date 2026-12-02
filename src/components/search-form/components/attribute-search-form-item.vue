<script setup lang="ts">
import { InputTypeEnum } from '@/enums';
import { attributeSearchFormItemProps } from '../types';
const props = defineProps(attributeSearchFormItemProps);
const emits = defineEmits(['update:formItem']);
const updateValue = (field: any, value: any) => {
  emits('update:formItem', field, value);
};
const toOptions = (attribute: BasicData.AttributeResponse) => {
  return attribute.attributeItems
    ?.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map(item => ({
      label: item.name!,
      value: item.value!,
    }));
};
</script>
<template>
  <n-form-item :key="attribute.code!" :path="String(attribute.code)" :label="attribute.name!">
    <!-- 文本输入框 -->
    <n-input
      v-if="attribute.inputType === InputTypeEnum.Text"
      v-model:value="record[schema.field as string][attribute.code!]"
      clearable
      :placeholder="`请输入${attribute.name}`"
      @update:value="updateValue(schema.field, record[schema.field as string])"
    />

    <!-- 数字输入框 -->
    <n-input-number
      v-else-if="attribute.inputType === InputTypeEnum.Number"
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

    <!-- 复选框组 -->
    <n-checkbox-group
      v-else-if="attribute.inputType === InputTypeEnum.Checkbox"
      v-model:value="record[schema.field as string][attribute.code!]"
      @update:value="updateValue(schema.field, record[schema.field as string])"
    >
      <n-space>
        <n-checkbox v-for="item in attribute.attributeItems" :key="item.value!" :value="item.value!" :label="item.name!" />
      </n-space>
    </n-checkbox-group>

    <!-- <QRadio v-if="attribute?.inputType == InputTypeEnum.Radio" :value="formData[attribute.code!]?.items[0]?.attributeItemValue" @update:value="updateValue"></QRadio> -->
  </n-form-item>
</template>

<style scoped></style>
