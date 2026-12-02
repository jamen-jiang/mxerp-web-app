import SignEntryApi from '@/api/sign-entry';
import { useAuthStore, useRefStore } from '@/store/modules';
import { localStg } from '@/utils/storage';
import { MessageRenderMessage, NAlert } from 'naive-ui';
import SvgIcon from '@/components/custom/svg-icon.vue';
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
export const errorHandle = (status: number, message: string) => {
  switch (status) {
    case 1:
      window.$message?.error('token无效');
      break;
    case 2:
      window.$message?.error('token过期');
      // toSignIn();
      break;
    case 401:
      window.$message?.error('权限不足,请联系管理员');
      break;
    case 403:
      window.$message?.error('403');
      break;
    // case 98:
    //   window.$message?.error(message);
    //   break;
    case 99:
      window.$message?.error('系统异常');
      break;
    default:
      window.$message?.error(message, { render: renderMessage, duration: 8000 });
    // window.$message?.error(message);
  }
};
const renderMessage: MessageRenderMessage = props => {
  return h(
    NAlert,
    {
      closable: props.closable,
      onClose: props.onClose,
      type: 'default',
      style: {
        whiteSpace: 'pre-line',
      },
    },
    {
      default: () => props.content,
      icon: () =>
        h(SvgIcon, {
          icon: 'fluent-dismiss-circle-48-filled',
          style: {
            color: '#f5222d',
            fontSize: '20px',
          },
        }),
    }
  );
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
