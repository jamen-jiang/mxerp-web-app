export class Lock {
  private isLocked: boolean = false;
  private waitingResolvers: Array<() => void> = [];

  async acquire(): Promise<void> {
    if (this.isLocked) {
      return new Promise(resolve => {
        this.waitingResolvers.push(resolve);
      });
    }
    this.isLocked = true;
  }

  release(): void {
    if (this.waitingResolvers.length > 0) {
      const nextResolver = this.waitingResolvers.shift();
      if (nextResolver) {
        nextResolver();
      }
    } else {
      this.isLocked = false;
    }
  }
}
