import { BASIC_DATA_PAGESIZE } from '@/constants/basic';
import { ValueAtom } from 'naive-ui/es/select/src/interface';
import { IsAny, Paths } from 'type-fest';
type SelectConfig<Response, Request extends Base.PagedResultRequestDto> = {
  api: ((request: Request) => Promise<Base.ApiResult<any[]>>) | (() => Promise<Base.ApiResult<any[]>>);
  searchValue: IsAny<Request> extends true ? string | [string, string] : Paths<Request> | [Paths<Request>, Paths<Request>];
  form: Request;
  updateValue?: (value: any) => void;
  isLoad: boolean;
};
export const useSelect = <Response, Request extends Base.PagedResultRequestDto>(config: SelectConfig<Response, Request>) => {
  config.form = config.form ?? ({} as Request);
  config.form.pageIndex = config.form.pageIndex ??= 1;
  config.form.pageSize = config.form.pageSize ?? BASIC_DATA_PAGESIZE;
  const isLoad = ref(config.isLoad);
  const options = ref<Response[]>([]);
  const update = async () => {
    if (!isLoad.value) return;
    config.form.uniqueValues = config.form.uniqueValues?.filter(x => x) ?? [];
    const res = await config.api(config.form);
    if (res.data.length > 0) {
      options.value.push(...res.data);
    }
  };
  const search = (str?: string) => {
    if (isLoad.value) {
      options.value = [];
      config.form[config.searchValue as keyof Request] = str as any;
      updatePageRequest({ pageIndex: 1 });
      update();
    }
  };
  const scroll = () => {
    updatePageRequest({ pageIndex: (config.form.pageIndex ?? 0) + 1 });
    update();
  };
  /**
   * update search params
   *
   * @param params
   */
  const updateForm = (params: Partial<Request>) => {
    Object.assign(config.form, params);
  };
  const updatePageRequest = (params: Partial<Base.PagedResultRequestDto>) => {
    Object.assign(config.form, params);
  };
  const updateValue = async (
    value:
      | string
      | number
      | ValueAtom
      | string[]
      | number[]
      | ValueAtom[]
      | (ValueAtom | null | undefined)
      | (string[] | null | undefined)
      | (number[] | null | undefined)
      | (ValueAtom[] | null | undefined)
  ) => {
    config.form.uniqueValues = [];
    if (value instanceof Array) {
      config.form.uniqueValues = value;
    } else {
      if (value) {
        config.form.uniqueValues.push(value);
      }
    }
    if (config.updateValue) {
      config.updateValue(value);
    }
  };
  const start = async () => {
    isLoad.value = true;
    await update();
  };
  const stop = () => {
    isLoad.value = false;
  };
  update();
  return {
    options,
    scroll,
    search,
    updateValue,
    updateForm,
    start,
    stop,
  };
};
