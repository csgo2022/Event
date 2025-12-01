<script setup>
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores'
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

</script>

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

<style scoped>
</style>
