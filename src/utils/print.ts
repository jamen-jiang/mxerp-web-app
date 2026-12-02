//import Print from 'print-js';
import { useSocketStore } from '@/store/modules';
export function print(res: Blob, callback?: Function) {
  var socketStore = useSocketStore();
  socketStore.socket?.send(res);
  // var href = window.URL.createObjectURL(res); //创建下载的链接
  // Print({
  //   printable: href, // 打印路径或者页面元素id、ref、class
  //   type: 'pdf', // 打印文件类型
  //   //showModal: true, // 在检索或处理大型PDF文件时显示用户反馈
  //   //modalMessage: '正在加载...', // 向用户显示的反馈消息
  //   onPrintDialogClose() {
  //     if (callback) callback();
  //   },
  // });
  // fetch('http://localhost:5566/', {
  //   method: 'POST',
  //   body: res,
  // })
  //   .then(response => {
  //     if (response.ok) {
  //       // 成功，静默
  //       return;
  //     }
  //     // 非成功状态：尝试读取服务端返回的错误文本
  //     return response
  //       .text()
  //       .then(errMsg => {
  //         if (errMsg && errMsg.trim()) {
  //           window.$message?.error(errMsg);
  //         } else {
  //           window.$message?.error('打印程序可能未启动,请检查!');
  //         }
  //       })
  //       .catch(() => {
  //         window.$message?.error('打印程序可能未启动,请检查!');
  //       });
  //   })
  //   .catch(() => {
  //     // 网络错误或请求失败
  //     window.$message?.error('打印程序可能未启动,请检查!');
  //   });
}
