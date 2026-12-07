import SignEntryApi from '@/api/sign-entry';
import { useAuthStore, useRefStore } from '@/store/modules';
import { localStg } from '@/utils/storage';
import { Method, RespondedAlovaGenerics } from 'alova';
import { AlovaGenericsType } from './type';
import { AxiosResponse } from 'axios';

export const getAuthorization = () => {
  const token = localStg.get('token');
  const Authorization = token ? `Bearer ${token}` : null;
  return Authorization;
};
/** refresh token */
export const handleRefreshToken = async () => {
  const { resetStore } = useAuthStore();

  const rToken = localStg.get('refreshToken') || '';
  const refreshTokenMethod = SignEntryApi.refreshToken(rToken);

  // set the refreshToken role, so that the request will not be intercepted
  refreshTokenMethod.meta = {
    authRole: 'refreshToken',
  };

  try {
    const { data } = await refreshTokenMethod;
    localStg.set('token', data.token);
    localStg.set('refreshToken', data.refreshToken);
  } catch (error) {
    resetStore();
    throw error;
  }
};
export const errorHandle = (_status: number, message: string) => {
  window.$message?.error(message);
};
/**
 * 开启一个下载对话框
 * @param downloadUrl ：下载文件的链接
 * @param filename ：保存文件的名称
 * @returns
 */
export const openDownloadDialog = (method: Method<RespondedAlovaGenerics<AlovaGenericsType, AxiosResponse<Blob, any>, unknown>>) => {
  const refStore = useRefStore();
  refStore.downloadViewRef.openDialog(method);
};
