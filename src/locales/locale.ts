import commonenUS from './common-langs/en-US';
import commonzhCN from './common-langs/zh-CN';
import enUS from './langs/en-us.json';
import zhCN from './langs/zh-cn.json';

const locales = {
  'zh-CN': { ...zhCN, ...commonzhCN },
  'en-US': { ...enUS, ...commonenUS },
} satisfies Record<App.I18n.LangType, App.I18n.Schema>;

export default locales;
