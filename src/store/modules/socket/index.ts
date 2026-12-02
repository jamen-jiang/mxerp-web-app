/**
 * 定义基于pinia的store存储
 * 设置相关的store数据（Socket）
 * @author Jamen
 * @since 2022-08-11
 */
import { SetupStoreId } from '@/enums';
import Socket from '@/utils/socket';
import { defineStore } from 'pinia';

export const useSocketStore = defineStore(SetupStoreId.socket, () => {
  const data = ref('');
  const socket = ref<Socket>();
  const initSocket = ref(false);
  function init() {
    socket.value = new Socket(
      'ws:/localhost:5566',
      data => {
        window.$message?.error(data);
      },
      error => {
        //console.log('ws open 连接失败', error);
        //console.log(error);
      }
    );
    initSocket.value = true;
  }
  return {
    data,
    socket,
    initSocket,
    init,
  };
});
