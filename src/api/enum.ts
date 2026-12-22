import Ky from '@/ky';

/**
 * @description 枚举接口
 */
export default class EnumApi {
  static getComboBoxs = () => {
    let url = '/Enum/GetComboBoxs';
    return Ky.Get<Array<Base.ComboBox>>(url);
  };
}
