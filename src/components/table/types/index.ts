import { SearchFormProps } from '@/components/search-form/types';
import { simplyOmit } from '@/utils/simplyOmit';
import { dataTableProps, DataTableSize } from 'naive-ui';
import { ExtractPublicPropsTypes } from '../../utils';
import { TableBaseColumn, TableColumn } from 'naive-ui/es/data-table/src/interface';
export type Column<T = any> = TableColumn<T> & {
  vif?: boolean | (() => boolean);
  exportRender?: (row: T, rowIndex: number) => any; // 用于导出（优先使用）
};
export type Columns<T = any> = Column<T>[];
export const tableProps = {
  ...simplyOmit(dataTableProps, ['columns', 'scrollX', 'flexHeight', 'singleLine', 'virtualScroll', 'virtualScrollX', 'virtualScrollHeader']),
  columns: {
    type: Array as PropType<Columns<any>>,
  },
  searchFormProps: {
    type: Object as PropType<SearchFormProps>,
  },
  height: {
    type: [Number, String, null] as PropType<number | string | null>,
    default: '100%',
  },
  tree: {
    type: Boolean,
  },
  scrollX: {
    type: [Number, String] as PropType<number | string>,
    default: 0,
  },
  flexHeight: {
    type: Boolean,
    default: true,
  },
  singleLine: {
    type: Boolean,
    default: true,
  },
  virtualScroll: {
    type: Boolean,
    default: true,
  },
  // size: {
  //   type: String as PropType<DataTableSize>,
  //   default: 'small',
  // },
} as const;

export type TableProps = ExtractPublicPropsTypes<typeof tableProps>;
