<script setup>
import { User, Lock } from '@element-plus/icons-vue'
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { userRegisterService, userLoginService } from '@/api/user.js'
import { useUserStore } from '@/stores'

// 注册和登录切换标识
const isRegister = ref(false)

// 和 form 表单中的 ref 属性进行绑定的
const form = ref()

// 注册（用于提交注册的 form对象，看提供的API文档字段一一对应即可）
const formModel = ref({
  username: '',
  password: '',
  repassword: ''
})

/**
 * 自定义校验和校验规则
 * @param {*} rule 校验规则
 * @param {*} value 校验字段
 * @param {*} callback 回调函数
 */
const validatePass2 = (rule, value, callback) => {
  if (value !== formModel.value.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

// 表单校验规则（规则不需要响应式的，普通对象就可以了）
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      min: 5,
      max: 10,
      message: '用户名是5-10位字符',
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    {
      pattern: /^\S{6,15}$/,
      message: '密码是6-15位非空字符',
      trigger: 'blur'
    }
  ],
  repassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      pattern: /^\S{6,15}$/,
      message: '密码是6-15位非空字符',
      trigger: 'blur'
    },
    { validator: validatePass2, trigger: 'blur' }
  ]
}

/**
 * 用户注册
 */
const register = async () => {
  await form.value.validate()
  await userRegisterService(formModel.value)
  ElMessage.success('注册成功！')
  // 切换到登录
  isRegister.value = false
}

// 切换（登录/注册）的时候，重置表单内容
watch(isRegister, () => {
  formModel.value = {
    username: '',
    password: '',
    repassword: ''
  }
})

const userStore = useUserStore()
const router = useRouter()

/**
 * 用户登录
 */
const login = async () => {
  await form.value.validate()
  const res = await userLoginService(formModel.value)
  userStore.setToken(res.data.token)
  ElMessage.success('登录成功！')
  router.push('/')
}
</script>
<template>
  <!-- 
    结构相关：
      1. el-row 表示一行，一行分成24列。
      2. el-col 表示列
        - :span="12"  代表在一行中，占12份（50%）
        - :span="6"   代表在一行中，占6份（25%）
        - :offset="3" 代表在一行中，左侧 margin 份数，偏移量

      3. el-form 整个表单组件
      4. el-form-item 表单的一行（一个表单域）
      5. el-input 表单元素（输入框）
    
    校验相关（一个是四个，必须得配置的）：
      1. el-form => :model="ruleForm"          定的是整个 form 的数据对象。
      2. el-form => :rules="rules"             绑定整个 rules 规则对象 { 数据和规则一一对应 }。
      3. 表单元素 => v-model="ruleForm.xxxx"    给表单元素，绑定form的子属性
      4. prop：el-form-item => prop配置生校的是哪个校验规则（和rules中的字段要对应）
    
    表单校验规则：
      1. 非空校验 required: true, message: '请输入用户名', trigger 触发校验的时机 blur或 change。
      2. 长度校验 min 最小字符长度, max 最大字符长度。 
      3. 正则校验 pattern: 正则规则。
      4. 自定义校验规则，自定义函数进行校验（非空，长度，正则无法满足的时候需要使用自定义校验规则）。
        - 案例：请再次输入密码
        - { validator: validatePass2, trigger: 'blur' } 
        - validator 指向的是一个函数，validatePass2() 自定义函数，判断两次输入的密码是否一致。
        - validatePass2 = (rule, value, callback) 
        -- rule 当前校验规则相关信息
        -- value 所校验的表单元素目前的表单值
        -- callback 回调函数，无论是成功还是失败都需要回调函数。
        --- callback() 校验成功。
        --- callback(new Error(错误信息)) 校验失败。
   -->
  <el-row class="login-page">
    <el-col :span="12" class="bg" />
    <el-col :span="6" :offset="3" class="form">
      <!-- 注册表单 -->
      <el-form
        ref="form"
        :model="formModel"
        :rules="rules"
        size="large"
        autocomplete="off"
        v-if="isRegister"
      >
        <el-form-item>
          <h1>注册</h1>
        </el-form-item>
        <el-form-item prop="username">
          <el-input
            v-model="formModel.username"
            :prefix-icon="User"
            placeholder="请输入用户名"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="formModel.password"
            :prefix-icon="Lock"
            type="password"
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-form-item prop="repassword">
          <el-input
            v-model="formModel.repassword"
            :prefix-icon="Lock"
            type="password"
            placeholder="请输入再次密码"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            @click="register"
            class="button"
            type="primary"
            auto-insert-space
          >
            注册
          </el-button>
        </el-form-item>
        <el-form-item class="flex">
          <el-link type="info" :underline="false" @click="isRegister = false">
            ← 登录
          </el-link>
        </el-form-item>
      </el-form>

      <!-- 登录表单 -->
      <el-form
        ref="form"
        :model="formModel"
        :rules="rules"
        size="large"
        autocomplete="off"
        v-else
      >
        <el-form-item>
          <h1>登录</h1>
        </el-form-item>
        <el-form-item prop="username">
          <el-input
            v-model="formModel.username"
            :prefix-icon="User"
            placeholder="请输入用户名"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="formModel.password"
            name="password"
            :prefix-icon="Lock"
            type="password"
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-form-item class="flex">
          <div class="flex">
            <el-checkbox>记住我</el-checkbox>
            <el-link type="primary" :underline="false">忘记密码？</el-link>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button
            @click="login"
            class="button"
            type="primary"
            auto-insert-space
            >登录</el-button
          >
        </el-form-item>
        <el-form-item class="flex">
          <el-link type="info" :underline="false" @click="isRegister = true">
            注册 →
          </el-link>
        </el-form-item>
      </el-form>
    </el-col>
  </el-row>
</template>

<style lang="scss" scoped>
.login-page {
  height: 100vh;
  background-color: #fff;
  .bg {
    background:
      url('@/assets/logo2.png') no-repeat 60% center / 240px auto,
      url('@/assets/login_bg.jpg') no-repeat center / cover;
    border-radius: 0 20px 20px 0;
  }
  .form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    user-select: none;
    .title {
      margin: 0 auto;
    }
    .button {
      width: 100%;
    }
    .flex {
      width: 100%;
      display: flex;
      justify-content: space-between;
    }
  }
}
</style>
