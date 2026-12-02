import Alova from '@/alova';

/**
 * @description 登录登出接口
 */
export default class SignEntryApi {
  /**
   * @description 登录
   * @param params
   * @returns
   */
  static signIn = (data: SignEntry.SignInRequest) => {
    const url = '/SignEntry/SignIn';
    return Alova.Post<SignEntry.SignInResponse>(url, data, { showLoading: true });
  };

  static refreshToken = (refreshToken: string) => {
    const url = '/SignEntry/RefreshToken';
    const data: SignEntry.RefreshTokenRequest = { refreshToken: refreshToken };
    return Alova.Post<SignEntry.SignInResponse>(url, data);
  };
  /**
   * @description 登出
   * @returns
   */
  static signOut = (refreshToken: string) => {
    const url = '/SignEntry/SignOut';
    const data: SignEntry.RefreshTokenRequest = { refreshToken: refreshToken };
    return Alova.Post(url, data, { showLoading: true });
  };
}
