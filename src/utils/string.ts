export const firstLetterLowerCase = (str: string) => {
  if (str == str.toUpperCase()) return str.toLowerCase();
  if (!/^[A-Za-z]/.test(str)) {
    console.error('参数去收尾空格后第一个字符不是字母');
    return str;
  }
  let first = str.substring(0, 1).toLowerCase();
  let newTxt = '';

  // 方法一：for遍历
  for (let i = str.length - 1; i >= 1; i--) {
    newTxt = str[i] + newTxt;
    // 最后一次把首字母也拼进去
    if (i === 1) newTxt = first + newTxt;
  }
  return newTxt;
};
