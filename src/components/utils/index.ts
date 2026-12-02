type RemoveReadonly<T> = {
  -readonly [key in keyof T]: T[key];
};
export type ExtractPublicPropsTypes<T> = Partial<RemoveReadonly<ExtractPropTypes<T>>>;
export function createInjectionKey<T>(key: string): InjectionKey<T> {
  return key as any;
}
