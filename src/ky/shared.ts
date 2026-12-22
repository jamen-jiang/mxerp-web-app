import { localStg } from '@/utils/storage';

/** 与 alova 版本一致: 从 localStorage 取 token 拼 Authorization */
export const getAuthorization = () => {
  const token = localStg.get('token');
  return token ? `Bearer ${token}` : null;
};