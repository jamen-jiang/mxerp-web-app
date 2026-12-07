import { FormSchemas, SearchFormProps } from '@/components/search-form/types';
import { Columns } from '@/components/table/types';
import { BASIC_PAGESIZE, BASIC_PAGESIZES } from '@/constants/basic';
import { PaginationProps } from 'naive-ui';
import { CreateRowKey } from 'naive-ui/es/data-table/src/interface';
type TableConfig<Response, Request extends Base.PagedResultRequestDto> = {
  api?: ((request: Request) => Promise<Base.ApiResult<Base.PagedResultDto<Response> | Response[]>>) | (() => Promise<Base.ApiResult<Base.PagedResultDto<Response> | Response[]>>);
  rowKey: CreateRowKey<Response>;
  tableColumns: Columns<Response>;
  form?: Request;
  searchColumns?: () => FormSchemas<Request>;
  immediate?: boolean;
};

export const useTable = <Response, Request extends Base.PagedResultRequestDto>(config: TableConfig<Response, Request>) => {
  config.immediate = config.immediate ?? true;
  if (config.form) {
    config.form.pageIndex = config.form.pageIndex ?? 1;
    config.form.pageSize = config.form.pageSize ?? BASIC_PAGESIZE;
  }
  const tableColumns = ref(config.tableColumns);
  const form = ref(config.form ?? {}) as Ref<Request>;
  const data = ref<Response[] | undefined>([]);
  const init = async () => {
    updatePageRequest({ uniqueValues: [], pageIndex: form.value.pageIndex ?? 1, pageSize: form.value.pageSize ?? BASIC_PAGESIZE });
    if (config.api) {
      const res = await config.api(form.value);
      if ((res.data as Base.PagedResultDto).items) {
        pagination.itemCount = (res.data as Base.PagedResultDto).totalCount;
        data.value = (res.data as Base.PagedResultDto).items;
      } else {
        data.value = res.data as Response[];
      }
    }
  };
  const refresh = async () => {
    updatePageRequest({ pageIndex: 1 });
    pagination.page = 1;
    await init();
  };
  const searchFormProps = computed<SearchFormProps>(() => {
    return {
      form: form.value,
      schemas: config.searchColumns ? config.searchColumns() : [],
      search: refresh,
      onUpdateForm: form => {
        updateForm(form);
      },
    };
  });
  const pagination: PaginationProps = reactive({
    page: form.value.pageIndex,
    pageSize: form.value.pageSize,
    pageSizes: BASIC_PAGESIZES,
    itemCount: 0,
    showSizePicker: true,
    showQuickJumper: true,
    onUpdatePage: async (page: number) => {
      pagination.page = page;
      updatePageRequest({ pageIndex: page });
      init();
    },
    onUpdatePageSize: async (pageSize: number) => {
      pagination.pageSize = pageSize;
      pagination.page = 1;
      updatePageRequest({ pageIndex: 1, pageSize: pageSize });
      init();
    },
  });
  /**
   * update search params
   *
   * @param params
   */
  const updateForm = (params: Partial<Request>) => {
    Object.assign(form.value, params);
  };
  const updatePageRequest = (params: Partial<Base.PagedResultRequestDto>) => {
    Object.assign(form.value, params);
  };
  if (config.immediate) {
    refresh();
  }

  return {
    data,
    rowKey: config.rowKey,
    searchFormProps,
    refresh,
    pagination,
    tableColumns,
    updateForm,
    form,
  };
};
