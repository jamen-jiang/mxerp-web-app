import dayjs from 'dayjs';

/**
 * 把传入日期设为当天开始时刻 00:00:00
 *
 * @param d 日期（Date / 时间戳 / 字符串），不传则为今天
 * @returns Date 对象
 */
export const startOfDay = (d?: number | string | Date) => {
  return dayjs(d ?? undefined)
    .startOf('day')
    .toDate();
};

/**
 * 把传入日期设为当天结束时刻 23:59:59.999
 *
 * @param d 日期（Date / 时间戳 / 字符串），不传则为今天
 * @returns Date 对象
 */
export const endOfDay = (d?: number | string | Date) => {
  return dayjs(d ?? undefined)
    .endOf('day')
    .toDate();
};

/**
 * 前 N 个月那天的结束时刻 23:59:59.999
 *
 * <p>dayjs 的 subtract 自带月末溢出处理：3月31日 - 1月 → 2月28日
 *
 * @param number 前 N 个月，默认 1
 * @returns Date 对象
 */
export const prevMonthDate = (number = 1) => {
  return dayjs().subtract(number, 'month').startOf('day').toDate();
};
