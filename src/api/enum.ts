import Ky from '@/ky';

/**
 * @description 枚举接口
 */
export default class EnumApi {
  static getComboBoxs = () => {
    let url = '/Enum/GetComboBoxs';
    return Ky.get<Array<Base.ComboBox>>(url);
  };
}
