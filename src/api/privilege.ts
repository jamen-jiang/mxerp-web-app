import Ky from '@/ky';

/**
 * @description 权限接口
 */
export default class PrivilegeApi {
  //拥有的权限
  static getPrivileges = (master: string, masterValue: number) => {
    let url = '/Privilege/GetPrivileges';
    let params = { master, masterValue };
    return Ky.Get<Array<System.PrivilegeDto>>(url, { params });
  };
  //设置权限
  static changePrivileges = (data: System.PrivilegeSetRequest) => {
    let url = '/Privilege/ChangePrivileges';
    return Ky.Post(url, data);
  };
}
