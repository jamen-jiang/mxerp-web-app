import * as ExcelJS from '@protobi/exceljs';
import { getTextFromVNode } from './vnode';
import { CreateRowKey, TableBaseColumn } from 'naive-ui/es/data-table/src/interface';
import { Column, Columns } from '@/components/table/types';
import dayjs from 'dayjs';

export interface ExportOptions {
  fileName?: string;
  columns?: Columns;
  data?: any[];
  uniqueValues?: Array<number | string>;
  rowKey: CreateRowKey<any>;
}

const getDefaultFileName = (fileName?: string): string => {
  return `${fileName ?? 'export'}${dayjs().format('YYYYMMDDHHmmssSSS')}`;
};

const getExportTitle = (col: TableBaseColumn): string | undefined => {
  if (typeof col.title === 'function') {
    return getTextFromVNode(col.title(col));
  }
  return col.title;
};

const isDateString = (str: string): boolean => {
  const trimmed = str.trim();
  if (!trimmed || trimmed.length < 6) return false;
  const dateRegex = /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.\d+)?)?)?(?:[+-]\d{2}:\d{2}|Z)?$/;
  const match = trimmed.match(dateRegex);
  if (!match) return false;
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  if (year < 1900 || year > 2099) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const dateObj = new Date(year, month - 1, day);
  if (dateObj.getFullYear() !== year || dateObj.getMonth() !== month - 1 || dateObj.getDate() !== day) {
    return false;
  }
  return true;
};

const toExcelDateSerial = (str: string): number | null => {
  const trimmed = str.trim();
  if (!trimmed) return null;
  const d = dayjs(trimmed);
  if (!d.isValid()) return null;
  const date = d.toDate();
  const epoch = new Date(1900, 0, 0);
  const diff = date.getTime() - epoch.getTime();
  let serial = diff / (24 * 60 * 60 * 1000);
  if (date >= new Date(1900, 2, 1)) serial += 1;
  return isFinite(serial) ? serial : null;
};

const normalizeValueWithFlag = (value: any): { value: any; isDate: boolean } => {
  if (value === null || value === undefined) {
    return { value, isDate: false };
  }
  if (typeof value === 'number') {
    return { value, isDate: false };
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') {
      return { value, isDate: false };
    }
    if (isDateString(trimmed)) {
      const serial = toExcelDateSerial(trimmed);
      if (serial !== null) {
        return { value: serial, isDate: true };
      }
    }
    return { value, isDate: false };
  }
  return { value, isDate: false };
};

const applyCellStyle = (cell: ExcelJS.Cell, options: { isDate?: boolean; isText?: boolean } = {}) => {
  cell.font = { name: 'Calibri', size: 11 };
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
  if (options.isDate) {
    cell.numFmt = 'yyyy-mm-dd hh:mm:ss';
  } else if (options.isText) {
    cell.numFmt = '@';
  }
};

const downloadExcel = async (workbook: ExcelJS.Workbook, fileName: string) => {
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
};

export const exportXlsx = async (options: ExportOptions): Promise<void> => {
  const { fileName, columns, data = [], uniqueValues = [], rowKey } = options;
  const finalFileName = getDefaultFileName(fileName);

  let finalData = data;
  if (uniqueValues && uniqueValues.length > 0) {
    finalData = data.filter(row => uniqueValues.includes(rowKey(row)));
  }

  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sheet1');

    if (!columns || columns.length === 0) {
      const keys = finalData.length > 0 ? Object.keys(finalData[0] || {}) : [];
      if (keys.length > 0) {
        const headerRow = worksheet.addRow(keys);
        headerRow.eachCell(cell => applyCellStyle(cell));
        finalData.forEach(row => {
          const values = keys.map(key => row[key]);
          const dataRow = worksheet.addRow(values);
          dataRow.eachCell(cell => {
            const raw = cell.value;
            if (typeof raw === 'string' && raw !== '') {
              applyCellStyle(cell, { isText: true });
            } else {
              applyCellStyle(cell);
            }
          });
        });
      }
      await downloadExcel(workbook, `${finalFileName}.xlsx`);
      return;
    }

    const exportColumns = columns.filter(
      col =>
        (col as TableBaseColumn).type != 'selection' &&
        (col as TableBaseColumn).type != 'expand' &&
        (col as TableBaseColumn).key != 'operate' &&
        !col.allowExport &&
        (!col.vif || (col.vif instanceof Function ? col.vif() : col.vif))
    ) as Array<TableBaseColumn & Column>;

    if (exportColumns.length === 0) {
      await downloadExcel(workbook, `${finalFileName}.xlsx`);
      return;
    }

    const header = exportColumns.map(col => getExportTitle(col));
    const headerRow = worksheet.addRow(header);
    headerRow.eachCell(cell => applyCellStyle(cell));

    const rowDataCache: Array<{ values: any[]; dateFlags: boolean[] }> = [];

    for (let rowIndex = 0; rowIndex < finalData.length; rowIndex++) {
      const row = finalData[rowIndex];
      const rowValues: any[] = [];
      const rowDateFlags: boolean[] = [];

      exportColumns.forEach(col => {
        const renderFn = (col as Column).exportRender ?? col.render;
        let cellValue: any;
        let isDate = false;

        if (renderFn) {
          const rendered = renderFn(row, rowIndex);
          if (typeof rendered === 'number') {
            cellValue = rendered;
          } else if (typeof rendered === 'string') {
            const result = normalizeValueWithFlag(rendered);
            cellValue = result.value;
            isDate = result.isDate;
          } else {
            const text = getTextFromVNode(rendered);
            const result = normalizeValueWithFlag(text);
            cellValue = result.value;
            isDate = result.isDate;
          }
        } else {
          const raw = row[col.key];
          const result = normalizeValueWithFlag(raw);
          cellValue = result.value;
          isDate = result.isDate;
        }

        if (cellValue === null || cellValue === undefined) {
          cellValue = '';
        }
        rowValues.push(cellValue);
        rowDateFlags.push(isDate);
      });

      rowDataCache.push({ values: rowValues, dateFlags: rowDateFlags });
    }

    rowDataCache.forEach(({ values }) => {
      worksheet.addRow(values);
    });

    for (let rowIdx = 0; rowIdx < rowDataCache.length; rowIdx++) {
      const { dateFlags } = rowDataCache[rowIdx];
      const excelRow = worksheet.getRow(rowIdx + 2);
      for (let colIdx = 0; colIdx < exportColumns.length; colIdx++) {
        const cell = excelRow.getCell(colIdx + 1);
        if (dateFlags[colIdx]) {
          applyCellStyle(cell, { isDate: true });
        } else if (typeof cell.value === 'string' && cell.value !== '') {
          applyCellStyle(cell, { isText: true });
        } else {
          applyCellStyle(cell);
        }
      }
    }

    // ==================== 列宽计算（完全自适应，不写死） ====================
    const calcWidth = (str: string): number => {
      let width = 0;
      for (const ch of str) {
        if (/[\u4e00-\u9fa5\u3000-\u303f\uFF00-\uFFEF]/.test(ch)) {
          width += 2;
        } else {
          width += 1;
        }
      }
      return width;
    };

    // 判断每列是否包含日期（用于固定日期列宽度）
    const columnHasDate = exportColumns.map((_, colIdx) => {
      return rowDataCache.some(row => row.dateFlags[colIdx]);
    });

    for (let colIdx = 0; colIdx < exportColumns.length; colIdx++) {
      let maxLen = 0;
      // 日期列单独处理：固定宽度20，因为日期格式固定
      if (columnHasDate[colIdx]) {
        maxLen = 20;
      } else {
        // 表头
        const headerVal = header[colIdx] ?? '';
        maxLen = calcWidth(String(headerVal));
        // 数据行
        for (let rowIdx = 0; rowIdx < rowDataCache.length; rowIdx++) {
          const val = rowDataCache[rowIdx].values[colIdx];
          const str = val !== undefined && val !== null ? String(val) : '';
          const width = calcWidth(str);
          if (width > maxLen) maxLen = width;
        }
      }
      // 统一内边距 +4，不设最小宽度（日期列除外，但已固定）
      const width = Math.min(maxLen + 4, 50);
      worksheet.getColumn(colIdx + 1).width = width;
    }
    // =====================================================================

    await downloadExcel(workbook, `${finalFileName}.xlsx`);
  } catch (error) {
    console.error('导出 Excel 失败:', error);
    throw error;
  }
};
