<script setup>
defineProps({
  title: {
    required: true,
    type: String
  }
})
</script>
<template>
  <!-- 封装组件：因为这个组件在后面文章分类，文章管理，个人中心中采用类似结构，所以在这里封装成组件。 -->
  <el-card class="page-container">
    <template #header>
      <div class="header">
        <span>{{ title }}</span>
        <div class="extra">
          <slot name="extra"></slot>
        </div>
      </div>
    </template>
    <!-- 通过插槽去定义内容部分 -->
    <slot></slot>
  </el-card>
</template>

<style lang="scss" scoped>
.page-container{
  min-height: 100%;
  box-sizing: border-box;
  .header{
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>