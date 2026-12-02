import Alova from '@/alova';

/**
 * @description 权限接口
 */
export default class PrivilegeApi {
  //拥有的权限
  static getPrivileges = (master: string, masterValue: number) => {
    let url = '/Privilege/GetPrivileges';
    let params = { master, masterValue };
    return Alova.Get<Array<System.PrivilegeResponse>>(url, { params });
  };
  //设置权限
  static changePrivileges = (data: System.PrivilegeSetRequest) => {
    let url = '/Privilege/ChangePrivileges';
    return Alova.Post(url, data);
  };
}
