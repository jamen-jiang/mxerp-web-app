/**
 * 定义基于pinia的store存储
 * 设置相关的store数据（属性）
 * @author Jamen
 * @since 2022-09-22
 */
import AttributeApi from '@/api/attribute';
import { AttributeScopeEnum, ProductTypeEnum, SetupStoreId } from '@/enums';
import { defineStore } from 'pinia';

// 创建store，defineStore调用后返回函数，调用该函数获得Store实体
export const useAttributeStore = defineStore(SetupStoreId.attribute, () => {
  const isInitAttributes = ref(false);
  const attributes = ref<Array<BasicData.AttributeResponse>>([]);
  //保存comboBoxs
  async function init() {
    const { data, isSuccess } = await AttributeApi.getBasicAttributes();
    if (isSuccess) {
      attributes.value = data;
      isInitAttributes.value = true;
    }
  }
  function get(code: string): BasicData.AttributeResponse | undefined {
    return attributes.value.find(x => x.code == code);
  }
  function getContent(scope: AttributeScopeEnum, productType: ProductTypeEnum, record?: Record<string, any>): string | undefined {
    let content: Array<string> = [];
    attributes.value
      .filter(x => x.scope == scope && x.productType == productType)
      .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
      .forEach(item => {
        let value = record ? (record[item.code!] ?? '') : '';
        if (value && value instanceof Array) {
          value = value.join(',');
        }
        content.push(`${item.name}: ${value}`);
      });
    return content.join('\n');
  }
  async function resetStore() {
    const store = useAttributeStore();
    store.$reset();
  }
  return {
    resetStore,
    attributes,
    isInitAttributes,
    init,
    get,
    getContent,
  };
});
