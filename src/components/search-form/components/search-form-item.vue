<script setup lang="ts">
import { searchFormItemProps } from '../types';
const props = defineProps(searchFormItemProps);
const emits = defineEmits(['update:formItem']);
// 这里类型复杂会导致构建类型声明文件失败，先用 Record<string, any> 解决
const componentProps = computed<Record<string, any>>(() => {
  const { componentProps } = props.schema;
  return componentProps instanceof Function ? componentProps() : (componentProps ?? {});
});
const updateValue = (field: any, value: any) => {
  emits('update:formItem', field, value);
};
</script>
<template>
  <n-form-item :label="schema.label" :path="schema.path">
    <n-input v-if="schema.type === 'Text'" :value="record[schema.field as string]" @update:value="value => updateValue(schema.field, value)" v-bind="componentProps" />

    <n-input-number v-if="schema.type === 'Number'" :value="record[schema.field as string]" v-bind="componentProps" @update:value="value => updateValue(schema.field, value)" />

    <q-select v-if="schema.type === 'Select'" :value="record[schema.field as string]" v-bind="componentProps" @update:value="value => updateValue(schema.field, value)" />

    <QDatePicker
      v-if="schema.type === 'DatePicker'"
      :start="record[schema.field[0]]"
      :end="record[schema.field[1]]"
      v-bind="componentProps"
      @update:start="(value: any) => updateValue(schema.field[0], value)"
      @update:end="(value: any) => updateValue(schema.field[1], value)"
    />

    <QNumberRange
      v-if="schema.type === 'NumberRange'"
      :start="record[schema.field[0]]"
      :end="record[schema.field[1]]"
      v-bind="componentProps"
      @update:start="(value: any) => updateValue(schema.field[0], value)"
      @update:end="(value: any) => updateValue(schema.field[1], value)"
    />

    <QRadio v-if="schema.type === 'Radio'" :value="record[schema.field as string]" v-bind="componentProps" @update:value="(value: any) => updateValue(schema.field, value)"></QRadio>

    <n-tree-select
      v-if="schema.type === 'TreeSelect'"
      :value="record[schema.field as string]"
      v-bind="componentProps"
      default-expand-all
      show-line
      @update:value="(value: any) => updateValue(schema.field, value)"
    ></n-tree-select>
  </n-form-item>
</template>

<style scoped></style>
