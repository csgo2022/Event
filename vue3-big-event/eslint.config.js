import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import eslintConfigPrettier from '@vue/eslint-config-prettier'

export default [
  {
    name: 'app/files-to-lint',
    files: ['**/*.{js,mjs,jsx,vue}']
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**']
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  ...pluginVue.configs['flat/essential'],
  skipFormatting,
  eslintConfigPrettier,

  {
    languageOptions: {
      // 配置 element 全局组件
      globals: {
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
      'vue/html-self-closing': [
        'error',
        {
          html: { void: 'any' } // 自闭合标签配置
        }
      ],
      // 添加未定义变量错误提示
      'no-undef': 'error'
    }
  }
]
