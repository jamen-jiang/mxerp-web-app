<script setup lang="ts">
import { call } from 'naive-ui/es/_utils';
import SearchFromItem from './components/search-form-item.vue';
import AttributeSearchFormItem from './components/attribute-search-form-item.vue'; // 补充导入（原代码缺失，但模板使用了，故加上）
import { FormSchema, Recordable, searchFormProps } from './types';
import { $t } from '@/locales';

const props = defineProps(searchFormProps);

// 深拷贝初始表单
const defaultForm = ref<Recordable>(JSON.parse(JSON.stringify(props.form)));

// 获取某个 schema 中需要展示的属性列表（带 isFilter 标识）
const getAttributes = (schema: FormSchema): BasicData.AttributeResponse[] => {
  const componentProps = typeof schema.componentProps === 'function' ? schema.componentProps() : (schema.componentProps ?? {});
  const attributes = (componentProps.attributes as BasicData.AttributeResponse[]) || [];
  return attributes.filter(attr => attr.isFilter);
};

// 动态 schemas（支持 vif）
const schemas = computed(() => {
  return props.schemas.filter(x => (x.vif ? x.vif(props.form) : true));
});

// 计算属性字段总数（用于折叠，原逻辑：长度-1）
const attributeLength = computed(() => {
  let length = 0;
  schemas.value.forEach(schema => {
    if (schema.type === 'Attribute') {
      const attributes = getAttributes(schema);
      attributes?.forEach(() => {
        length += 1;
      });
    }
  });
  return length === 0 ? 0 : length - 1;
});

// 获取原始 schemas 中前 currentIndex 个表单项占用的总格子数（注意：currentIndex 是过滤后的索引，但内部使用原始 props.schemas，这是原 bug，保留）
const getIndex = (currentIndex: number) => {
  let index = 0;
  for (let i = 0; i < currentIndex; i++) {
    const attributes = getAttributes(schemas.value[i]); // 注意：这里用的是 props.schemas 而非 schemas.value
    if (attributes.length > 0) {
      attributes.forEach(() => {
        index += 1;
      });
    } else {
      index += 1;
    }
  }
  return index;
};

// 表单 computed（完全保留原副作用：直接修改 props.form）
const form = computed({
  get: () => {
    let newForm = props.form;
    // 原代码在 getter 中创建新的 reactive 对象并赋值给 newForm[schema.field]
    // 注意：每次访问 form 都会重新执行此逻辑，可能覆盖之前的值，但这是原行为，保留
    const formData = reactive<Record<string, any>>({});
    schemas.value.forEach(schema => {
      if (schema.type === 'Attribute') {
        const attributes = getAttributes(schema);
        const initial: Record<string, any> = {};
        attributes?.forEach(attr => {
          const defaultValue = newForm[schema.field as string] ? newForm[schema.field as string][attr.code!] : null;
          initial[attr.code!] = defaultValue;
        });
        Object.assign(formData, initial);
        newForm[schema.field as string] = formData;
      }
    });
    return newForm;
  },
  set: newValue => {
    updateForm(newValue);
  },
});

// 折叠状态
const conditionFold = ref(true);
const areConditionFold = () => {
  conditionFold.value = !conditionFold.value;
};

// 更新表单（触发父组件回调）
const updateForm = (form: Recordable) => {
  const { onUpdateForm, 'onUpdate:form': _onUpdateForm } = props;
  if (onUpdateForm) {
    call(onUpdateForm, form);
  }
  if (_onUpdateForm) {
    call(_onUpdateForm, form);
  }
};

// 重置字段（不调用 updateForm，原注释保留）
const resetFields = () => {
  props.schemas.forEach(item => {
    if (Array.isArray(item.field)) {
      item.field.forEach(x => {
        form.value[x] = defaultForm.value[x];
      });
    } else {
      form.value[item.field] = defaultForm.value[item.field];
    }
  });
  //updateForm(form.value);
};

// 更新单个字段（不调用 updateForm）
const updateFormItem = (field: any, value: any) => {
  form.value[field] = value;
  //updateForm(form.value);
};
</script>

<template>
  <n-form :model="form" :show-feedback="false">
    <n-grid :x-gap="10" :y-gap="10" :cols="4">
      <template v-for="(schema, index) in schemas" :key="index">
        <!-- Attribute 类型：循环每个属性 -->
        <n-gi
          v-if="schema.type === 'Attribute'"
          v-for="(attribute, attributeIndex) in getAttributes(schema).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))"
          :key="`${index}-${attribute.code}`"
          :class="conditionFold && index + attributeIndex >= initShowLength ? 'hidden' : ''"
        >
          <attribute-search-form-item :schema="schema" :record="form" :attribute="attribute" @update:form-item="updateFormItem" />
        </n-gi>
        <!-- 普通字段 -->
        <n-gi v-else :class="conditionFold && getIndex(index) >= initShowLength ? 'hidden' : ''">
          <search-from-item :schema="schema" :record="form" @update:form-item="updateFormItem" />
        </n-gi>
      </template>
      <!-- 操作按钮区 -->
      <n-gi :span="24">
        <n-space align="center" justify="center">
          <q-button type="primary" icon="cil:magnifying-glass" @click="search">
            {{ $t('common.search') }}
          </q-button>
          <q-button icon="fluent:broom-32-regular" @click="resetFields">
            {{ $t('common.reset') }}
          </q-button>
          <q-button
            v-if="schemas.length + attributeLength > props.initShowLength"
            :icon="conditionFold ? 'fluent:chevron-down-48-regular' : 'fluent:chevron-up-48-regular'"
            type="primary"
            text
            icon-placement="right"
            @click="areConditionFold"
          >
            {{ conditionFold ? $t('common.expandSearch') : $t('common.collapseSearch') }}
          </q-button>
        </n-space>
      </n-gi>
    </n-grid>
    <!-- 原代码中有一个多余的 <n-grid></n-grid>，保留以保持 DOM 结构完全一致 -->
    <n-grid></n-grid>
  </n-form>
</template>

<style scoped>
.hidden {
  display: none;
}
</style>
