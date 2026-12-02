import Alova from '@/alova';

/**
 * @description 枚举接口
 */
export default class EnumApi {
  static getComboBoxs = () => {
    let url = '/Enum/GetComboBoxs';
    return Alova.Get<Array<Base.ComboBox>>(url);
  };
}
