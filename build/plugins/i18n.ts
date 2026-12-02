import { type Plugin } from 'vite';
import { writeFile, readFile, readdir } from 'node:fs/promises';
export function setupI18nPlugin() {
  const plugin: Plugin = {
    name: 'i18n-plugin',
    apply: 'serve',
    enforce: 'pre',
    async configResolved() {
      const dir = 'build/plugins/langs';
      let files = await readdir('build/plugins/langs');
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const str = await readFile(`${dir}/${file}`, 'utf-8');
        const json = JSON.parse(str);
        if (i == 0) {
          await createSchema(json);
        }
        await createLands(file.split('.')[0], json);
      }
    },
  };
  return plugin;
}
async function createSchema(json: any) {
  let schema = `declare module '@i18n/types' {
  export type Schema = {
`;
  for (let key in json) {
    schema += setSchema(key, json[key], 1);
  }

  schema =
    schema.substring(0, schema.length - 1) +
    `
  }
}`;
  await writeFile('src/typings/i18n.d.ts', schema);
}

async function createLands(language: string, json: any) {
  let lang = `const local: import('@i18n/types').Schema = {
`;
  for (let key in json) {
    lang += setLang(key, json[key], 1);
  }
  lang =
    lang.substring(0, lang.length - 1) +
    `
};

export default local;`;
  await writeFile(`src/locales/common-langs/${language}.ts`, lang);
}

function setSchema(key: string, value: any, n: number) {
  let blank = '  ';
  for (let i = 1; i <= n; i++) {
    blank += '  ';
  }
  let schema = `${blank}${key}:`;
  if (value instanceof Object) {
    let newSchema = '';
    for (let k in value) {
      newSchema += setSchema(k, value[k], n + 1);
    }
    schema += ` {
${newSchema.substring(0, newSchema.length - 1)}
    };\n`;
  } else {
    schema += ` string;\n`;
  }
  return schema;
}
function setLang(key: string, value: any, n: number) {
  let blank = '';
  for (let i = 1; i <= n; i++) {
    blank += '  ';
  }
  let lang = `${blank}${key}:`;
  if (value instanceof Object) {
    let newLang = '';
    for (let key in value) {
      newLang += setLang(key, value[key], n + 1);
    }
    newLang += '}';
    lang += ` {
${newLang.substring(0, newLang.length - 2)}
  },\n`;
  } else {
    lang += ` '${value}',\n`;
  }
  return lang;
}
