/**
 * 定义基于pinia的store存储
 * 设置相关的store数据（combobox）
 * @author Jamen
 * @since 2022-09-22
 */
import EnumApi from '@/api/enum';
import { SetupStoreId } from '@/enums';
import { defineStore } from 'pinia';

// 创建store，defineStore调用后返回函数，调用该函数获得Store实体
export const useEnumStore = defineStore(SetupStoreId.Enum, () => {
  const isInitComboBoxs = ref(false);
  const comboBoxs = ref<Array<Base.ComboBox>>([]);
  //保存comboBoxs
  async function initComboBoxs() {
    const { data, isSuccess } = await EnumApi.getComboBoxs();
    if (isSuccess) {
      comboBoxs.value = data;
      isInitComboBoxs.value = true;
    }
  }

  function getLabel(category: string, value?: string | null) {
    if (!value) return undefined;
    let item = getItems(category)?.find(x => x.value == value);
    if (item) {
      if (item.label instanceof Function) {
        return item.label();
      } else {
        return item.label;
      }
    }
    return value;
  }
  function getItems(category: string): Array<Base.ComboBoxItem> | undefined {
    const comboBox = comboBoxs.value.find(x => x.category == category);
    if (comboBox?.comboBoxItems) {
      const dict = JSON.parse(JSON.stringify(comboBox?.comboBoxItems)) as Array<Base.ComboBoxItem>;
      return dict;
    }
    return undefined;
  }
  async function resetStore() {
    const store = useEnumStore();

    store.$reset();
  }
  return {
    resetStore,
    comboBoxs,
    initComboBoxs,
    isInitComboBoxs,
    getLabel,
    getItems,
  };
});
