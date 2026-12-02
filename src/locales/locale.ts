import zhCN from './langs/zh-cn';
import enUS from './langs/en-us';
import commonzhCN from './common-langs/zh-CN';
import commonenUS from './common-langs/en-US';

const locales: Record<App.I18n.LangType, App.I18n.Schema & import('@i18n/types').Schema> = {
  'zh-CN': { ...zhCN, ...commonzhCN },
  'en-US': { ...enUS, ...commonenUS },
};

export default locales;
