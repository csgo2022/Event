# 文档参考

---

## 1. 接口文档

https://apifox.com/apidoc/shared-26c67aee-0233-4d23-aab7-08448fdf95ff/api-93850835



## 2. 基础地址

http://big-event-vue-api-t.itheima.net



## 3. Element-plus

https://element-plus.org/zh-CN/



## 4. axios

https://www.axios-http.cn/docs/instance



## 5. vue-quill

https://vueup.github.io/vue-quill/



## 6. 账号密码

username：yang123456

password：123456


# 管理工具

---

> npm--->yarn--->pnpm（比较新的版本，比npm和yarn都要快，近2倍）

## 1. pnpm

1. pnpm

```bash
npm install -g pnpm
```

2. 创建项目（注意pnpm不支持init，需要使用create来创建项目。）

```bash
pnmp create vue   
```



## 2. eslint

1. eslint.config.js 文件

- 安装 ESlint 插件。
- 禁用 prettier format on save 关闭插件。

```js
import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import eslintConfigPrettier from '@vue/eslint-config-prettier'

export default [
  {
    name: 'app/files-to-lint',
    files: ['**/*.{js,mjs,jsx,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**'],
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  ...pluginVue.configs['flat/essential'],
  skipFormatting,
  eslintConfigPrettier,
  
  {
    languageOptions: {
      globals:{
        ElMessage: 'readonly',
        ElMessageBox: 'readonly',
        ElLoading: 'readonly'
      }
    },
    // 自定义规则覆盖
    rules: {
      'prettier/prettier': [
        'warn',
        {
          singleQuote: true, // 单引号
          semi: false, // 无分号
          printWidth: 80, // 每行宽度至多80字符
          trailingComma: 'none', // 不加对象|数组后面逗号
          endOfLine: 'auto' // 换行符不限制（win mac 不一致）
        }
      ],
      // Vue 规则
      'vue/multi-word-component-names': [
        'warn',
        {
          ignores: ['index'] // vue组件名称多个单词组成（忽略index.vue）
        }  
      ],
      'vue/no-setup-pros-destructure': ['off'], // 关闭 props 结构校验
      'vue/html-self-closing': ['error', {
        html: { void: 'any' } // 自闭合标签配置
      }],
      // 添加未定义变量错误提示
      'no-undef': 'error'
    }
  },
]
```

## 3. husky

> husky 是 git hooks 检测代码提交到仓库之前校验，是否存在语法错误。`如果存在语法错误是没办法提交的`。

1. 安装 husky 前需要初始化仓库。

```bash
git init
```

2. husky：在当前项目中安装并初始化 husky。

```bash
pnpm dlx husky-init && pnpm install
```

3. 配置 **.husky/pre-commit。**

```js
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

pnpm lint
```

注意：pnpm lint 命令只想的是 package.json 文件中的 script 脚本的 lint。

4. 可以检测：在当前项目手动调用 pnpm lint 检测提交到仓库的项目必须是符合规范的。

```bash
pnpm lint 
```

- pnpm lint 是全量检查（对所有代码进行校验），耗时问题，历史问题。

5. **暂存区 eslint 校验：安装 lint-staged 包依赖，更符合企业开发**。

```bash
pnpm i lint-staged -D
```

- package.json配置 lint-staged命令。

```bash
# 修改 package.json 文件
"lint-staged": {
  ".{js,ts,vue}": [
  	"eslint --fix"
  ]
}
  
# 配置一个 script 命令
"scripts": {
 	"lint-staged": "lint-staged"
}
```

- .husky/pre-commit 文件修改

```bash
pnpm lint
# 改成 lint-staged
pnpm lint-staged
```



# Element-Plus【重点】

---

## 1. 安装 element-plus

```bash
npm install element-plus --save
```

## 2. 按需导入，自动导入

> `unplugin-vue-components` 是一个 Vite 插件，它用于自动导入 Vue 组件，无需手动导入即可在项目中直接使用组件。这对于大型项目来说非常方便，可以减少大量的重复代码。
>
> `unplugin-auto-import` 是一个 Vite 插件，它可以自动导入 Vue、Vue Router、Pinia 等常用库的 API，无需手动导入，从而简化代码。

```bash
npm install -D unplugin-vue-components unplugin-auto-import
```

## 3. vite 中配置

```bash
// vite.config.ts
import { defineConfig } from 'vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  // ...
  plugins: [
    // ...
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
})
```

# 使用持久化

---

## 1. 持久化插件安装

```bash
# 持久化插件安装，在Pinia文档中查看
npm i pinia-plugin-persistedstate
```

## 2. 在 main.js 文件中使用

```js
import persist from 'pinia-plugin-persistedstate'
app.use(createPinia().use(persist))
```

## 3. 案例
```js
import { defineStore } from 'pinia'
import { ref } from 'vue'

// 用户模块 token, setToken, removeToken
export const useUserStore = defineStore('big-user', ()=>{
  const  token = ref('')

  /**
   * 设置 token
   * @param {*} newToken 
   */
  const setToken = (newToken) =>{
    token.value = newToken
  }

  /**
   * 移除 token
   */
  const removeToken = () =>{
    token.value = ''
  }

  return{
    token,
    setToken,
    removeToken
  }
},{
  // 持久化
  persist: true
})

```

## 4. pinia 独立维护

```js
// 在 stores/index.js 新建 index.js 文件
import { createPinia } from 'pinia'
import persist from 'pinia-plugin-persistedstate'

const pinia = createPinia()
pinia.use(persist)

export default pinia
```

再在 main.js 中进行导入并且挂载：

```js
import { createApp } from 'vue'
import App from '@/App.vue'
import router from '@/router'
// 1. 导出独立的 pinia
import pinia from '@/stores/index'
// 自己的代码尽量往下面放，保证优先级会高一点
import '@/assets/main.scss'

const app = createApp(App)

// 2. 使用 pinia
app.use(pinia)
app.use(router)
app.mount('#app')
```



# Config Provider 全局配置 

---

## 1. Config Provider

1. Config Provider 是 element-plus 框架中的全局配置。通过 Config Provider 来配置多语言，让你的应用可以随时切换语言。
2. 中英文切换。
3. 例如：select 下拉框在 element-plus 中是一个 **英文的** 需要将它设置成中文，所以需要使用 **Config Provider 全局配置** 。



## 2. 使用步骤

1. 在 App.vue 文件中引入中文包。

```js
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
```

2. 使用起来

```js
<template>
  <div>
    <!-- 
      注意：我们希望整个项目组件都是中文的，所以在 APP.vue 中进行配置。
            el-config-provider :locale="zhCn" 将组件中的英文转换成中文。例如：select 下拉框。 
    -->
    <el-config-provider :locale="zhCn">
      <router-view></router-view>
    </el-config-provider>
  </div>
</template>
```



# vue-quill

---

## 1. vue-quill

1. 富文本编辑器插件。
2. 在 vue3 中使用的。



## 2. 安装方式

```
npm install @vueup/vue-quill@latest --save
```



## 3. 导入

```js
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css';

// 在 vue3 中不需要注册，直接可以使用
export default {
  components: {
    QuillEditor
  }
}
```

## 4. 使用

```html
<template>
  <QuillEditor theme="snow" />
</template>

// 使用方式
<div class="editor">
  <QuillEditor theme="snow" />
</div>
```
