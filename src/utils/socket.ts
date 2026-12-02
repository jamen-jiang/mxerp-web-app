export default class Socket {
  // cb: 存储回调函数
  constructor(url: string, onmessage: (data: any) => void, onerror: (data: any) => void) {
    this.url = url;
    this.onmessage = onmessage;
    this.onerror = onerror;
    this.connect();
  }

  private readonly url: string = '';
  private onmessage?: (data: any) => void;
  private onerror?: (data: any) => void;
  // 和服务端连接的socket对象
  private ws?: WebSocket;
  private remainPayload: any[] = [];

  public async connect() {
    return new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(this.url);

      ws.onopen = e => {
        console.info('ws open 连接成功', e);
        this.remainPayload.forEach(payload => {
          ws.send(payload);
        });
        resolve();
      };

      // 得到服务端发送过来的数据
      ws.onmessage = e => {
        if (this.onmessage) {
          this.onmessage(e.data);
        }
      };

      ws.onerror = e => {
        if (this.onerror) {
          this.onerror(e);
          reject(e);
        }
      };

      // ws.onclose = e => {
      //   console.info('ws close', e);
      // };
      this.ws = ws;
    });
  }

  public async send(payload: any) {
    if (!payload || !this.ws) {
      if (!this.ws) {
        this.remainPayload.push(payload);
      }
      return;
    }
    if (this.isConnected) {
      this.ws.send(payload);
    } else {
      // 后端主动断开 前端发起请求 需要在连接一次
      await this.connect()
        .then(() => {
          this.ws?.send(payload);
        })
        .catch(error => {
          window.$message?.error('打印程序可能未启动,请检查!');
        });
    }
  }

  private get isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN;
  }

  public close() {
    if (this.ws) {
      this.ws.close();
      this.ws = undefined;
    }
  }
}
