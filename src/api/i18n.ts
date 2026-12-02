import Alova from '@/alova';

/**
 * @description 国际化接口
 */
export default class I18nApi {
  //国际化列表
  static query = (type: string, relationId?: number) => {
    let url = '/I18n/Query';
    let params = { type, relationId };
    return Alova.Get<Array<BasicData.I18nResponse>>(url, { params, showLoading: true });
  };
  //国际化设置
  static set = (data: Array<BasicData.I18nResponse>) => {
    let url = '/I18n/Set';
    return Alova.Put(url, { i18ns: data }, { showLoading: true });
  };
}
