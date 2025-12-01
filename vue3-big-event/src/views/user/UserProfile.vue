<script setup>
import { userUpdateInfoService } from '@/api/user'
import pageContainer from '@/components/pageContainer.vue'
import { useUserStore } from '@/stores'
import { ref } from 'vue'

// 注意：这里是在使用仓库中数据的初始值，所以要使用仓库的数据（无需响应式，所以解构无问题）
const { user: { id, email, nickname, username }, getUser } = useUserStore()
const form = ref({
  id,
  email,
  nickname,
  username
})

const formRef = ref()
const rules = ref({
  nickname: [
    { required: true, message: '请输入用户昵称', trigger: 'blur' },
    { pattern: /^\S{2,10}/, message: '昵称长度在 2 到 10 个非空字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入用户邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] }
  ]
})

const submitForm = async () =>{
  // 等待校验结果
  await formRef.value.validate()
  // 提交修改
  await userUpdateInfoService(form.value)
  // 通知 user 模块进行数据更新
  getUser()
  // 提示用户
  ElMessage.success('更新成功！')
}
</script>
<template>
  <page-container title="基本资料">
    <el-row>
      <el-col :span="12">
          <!-- 表单部分 -->
          <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
            <el-form-item label="登录名称">
              <el-input v-model="form.username" disabled></el-input>
            </el-form-item>
            <el-form-item label="用户昵称" prop="nickname">
              <el-input v-model="form.nickname"></el-input>
            </el-form-item>
            <el-form-item label="用户邮箱" prop="email">
              <el-input v-model="form.email"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="submitForm">提交修改</el-button>
            </el-form-item>
          </el-form>
      </el-col>
    </el-row>
  </page-container>
</template>