<script setup>
import {
  Management,
  Promotion,
  DataAnalysis,
  UserFilled,
  User,
  Crop,
  EditPen,
  SwitchButton,
  CaretBottom
} from '@element-plus/icons-vue'
import avatar from '@/assets/default.png'
import { useUserStore } from '@/stores'
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

onMounted(()=>{
  userStore.getUser() 
})

const handleCommand = async (command) =>{
  if(command === 'logout'){
    // 退出登录（退出需要清除 token 和 用户信息）
    await ElMessageBox.confirm(
      '你确认退出登录吗？',
      '温馨提示',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }
    )
    userStore.removeToken()
    userStore.setUser({})
    router.push('/login')
  }else{
    // 跳转操作
    router.push(`/user/${command}`)
  }
}
</script>

<template>
  <!-- 
    布局组件：
      1. el-container
      2. el-aside
      3. el-header
      4. el-footer
      5. el-main

      6. el-dropdown-menu
      
      7. el-menu
          - active-text-color 菜单激活颜色。
          - :default-active="$route.path" 配置默认菜单高亮项。
          - router：router选项开启，el-menu-item 的 index 就是点击跳转的路径。
      
      8. el-menu-item 一级菜单   
          - index="/article/channel" 配置的是访问跳转的路径，配合 default-active的值，实现高亮。
      
      9. el-sub-menu 多级菜单
          - template #title 多级菜单的标题（具名插槽）。
          - el-menu-item 多级菜单展开的内容（展开的部分是默认插槽配置的）。
  -->
  <el-container class="layout-container">
    <!-- 左侧菜单栏 -->
    <el-aside width="200px">
      <div class="el-aside__logo"></div>
      <el-menu
        active-text-color="#ffd04b"
        background-color="#232323"
        :default-active="$route.path"
        text-color="#fff"
        router
      >
        <el-menu-item index="/article/channel">
          <el-icon><Management /></el-icon>
          <span>文章分类</span>
        </el-menu-item>
        <el-menu-item index="/article/manage">
          <el-icon><Promotion /></el-icon>
          <span>文章管理</span>
        </el-menu-item>
        <el-menu-item index="/statistics">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据统计</span>
        </el-menu-item>
        <el-sub-menu index="/user">
          <!-- 多级菜单标题，采用的具名插槽 #title -->
          <template #title>
            <el-icon><UserFilled /></el-icon>
            <span>个人中心</span>
          </template>
          <!-- 展开的内容，默认插槽 -->
          <el-menu-item index="/user/profile">
            <el-icon><User /></el-icon>
            <span>基本资料</span>
          </el-menu-item>
          <el-menu-item index="/user/avatar">
            <el-icon><Crop /></el-icon>
            <span>更换头像</span>
          </el-menu-item>
          <el-menu-item index="/user/password">
            <el-icon><EditPen /></el-icon>
            <span>重置密码</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    <!-- 中间部分 -->
    <el-container>
      <!-- 头部信息 -->
      <el-header>
        <!-- 左侧，用户信息展示 -->
        <div>
          程序员：<strong>{{userStore.user.nickname || userStore.user.username}}</strong>
        </div>
        <!-- 右侧，下拉菜单 -->
        <el-dropdown placement="bottom-end" @command="handleCommand">
          <!-- 展示信息，头像 -->
          <span class="el-dropdown__box">
            <el-avatar :src="userStore.user.user_pic || avatar" />
            <el-icon><CaretBottom /></el-icon>
          </span>
          <!-- 具名插槽 -->
          <template #dropdown>
            <!-- 
              注意：command 命令不是随便取的，而是根据路由地址来写的。
              另外一个 logout 退出。
              功能实现：
                1. 在 el-dropdown 中去监测命令执行，如：@command="handleCommand"。
                2. 就是需要分析，在当前功能中命令它是包含两种操作的，一是：退出登录。二是：执行跳转功能。
            -->
            <el-dropdown-menu>
              <el-dropdown-item command="profile" :icon="User"
                >基本资料</el-dropdown-item
              >
              <el-dropdown-item command="avatar" :icon="Crop"
                >更换头像</el-dropdown-item
              >
              <el-dropdown-item command="password" :icon="EditPen"
                >重置密码</el-dropdown-item
              >
              <el-dropdown-item command="logout" :icon="SwitchButton"
                >退出登录</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <el-main>
        <router-view></router-view>
      </el-main>
      <!-- 页脚部分 -->
      <el-footer>大事件 ©2023 Created by 程序员</el-footer>
    </el-container>
  </el-container>
</template>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
  .el-aside {
    background-color: #232323;
    &__logo {
      height: 120px;
      background: url('@/assets/logo.png') no-repeat center / 120px auto;
    }
    .el-menu {
      border-right: none;
    }
  }
  .el-header {
    background-color: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .el-dropdown__box {
      display: flex;
      align-items: center;
      .el-icon {
        color: #999;
        margin-left: 10px;
      }

      &:active,
      &:focus {
        outline: none;
      }
    }
  }
  .el-footer {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    color: #666;
  }
}
</style>
