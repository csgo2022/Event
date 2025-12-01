<script setup>
import { artAddChannelService, atrEditChannelService } from '@/api/article'
import { ref } from 'vue'
const dialogVisible = ref(false)

// 表单数据绑定
const formModel = ref({
  cate_name: '', // 分类名称
  cate_alias: '' // 分类别名
})

// 校验表单数据
const formRef = ref()

// 表单规则校验
const rules = {
  cate_name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    {
      pattern: /^\S{1,10}$/,
      message: '分类名必须是1-10位的非空字符',
      trigger: 'blur'
    }
  ],
  cate_alias: [
    { required: true, message: '请输入分类别名', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9]{1,15}$/,
      message: '分类别名必须是1-15位的字母或数字',
      trigger: 'blur'
    }
  ]
}

/**
 * open 方法
 * @param {*} row 对象
 */
const open = (row) => {
  dialogVisible.value = true
  // console.log(row) 可以打印这个对象进行调试。
  // 添加分类 -> 传的是一个空对象，重置表单内容。 编辑分类 -> 存储了需要回显的数据。
  // 注意：这个位置数据回显很简单，只需要将传过来的数据赋值给当前表单对象即可（通过解构赋值）。
  // 这样做的好处是，如果是添加，就重置了表单的内容，打开 dialog 将一个空的对象传了进来。
  formModel.value = { ...row }
}

// 向外暴露方法
defineExpose({
  open
})

// 子传父
const emit = defineEmits(['success'])

// 提交的时候需要判断它这里到底是添加分类还是编辑分类（编辑分类会有一个 id传过来）。
// 添加分类和编辑分类它们走的接口是不一样的。
const onSubmit = async () =>{
  // formRef.value.validate() 校验表单，通过校验之后判单是编辑分类还是添加分类。
  await formRef.value.validate()
  const isEdit = formModel.value.id
  if(isEdit){
    await atrEditChannelService(formModel.value)
    ElMessage.success('编辑成功！')
  }else{
    await artAddChannelService(formModel.value)
    ElMessage.success('添加成功！')
  }
  // 需求：无论是添加还是编辑，完成后都需要做两件事情。1是：关闭弹层。2是：更新列表。
  // 这里的更新列表涉及的是子传父。
  dialogVisible.value = false
  emit('success', isEdit)
}
</script>
<template>
  <!-- 
    弹层属性分析：
      - v-model="dialogVisible" 绑定的是一个 boolean 值。
      - title 配置的是标题。
      - width 配置的是宽度。
      - :before-close 配置的是关闭 dialog 之前需要完成哪些操作（这个我们暂时不需要，只保留前三个）。
    
    添加分类弹层：
      1. 需求：弹层在添加分类和编辑分类的时候都是需要用到的，所以在这里将它抽出来成一个组件，便于复用。
      2. 例如：如果没有向外暴露任何东西，意味着别人根本就改变不了当前组件的内容（内容部分将来会是一个表单，渲染表单，还需要做表单回显）。
      3. 组件对外暴露一个方法，open 方法。基于 open 传来的参数去区分到底是添加还是编辑。
        - 调用 open({}) 传过来的是一个空对象，这个时候表示需要添加分类，无需回显。
        - open({ id, cate_name, ......}) 说明是编辑分类，表单渲染需要回显。
        - open() 调用后，可以打开弹层 
    
    el-form：表单
      :mode="formModel" 这里就是:mode 而不是 v-model 注意敲代码的时候不要让它跳成了 v-mode。
  -->
  <el-dialog v-model="dialogVisible" :title="formModel.id? '编辑分类':'添加分类'" width="30%" label-width="100px">
    <el-form ref="formRef" :mode="formModel" :rules="rules" style="padding-right: 30px;" autofocus>
      <el-form-item label="分类名称" prop="cate_name">
        <el-input v-model="formModel.cate_name" placeholder="请输入分类名称" minlength="1" maxlength="10"></el-input>
      </el-form-item>
      <el-form-item label="分类别名" prop="cate_alias">
        <el-input v-model="formModel.cate_alias" placeholder="请输入分类别名" minlength="1" maxlength="15"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="onSubmit">确认</el-button>
      </div> 
    </template>
  </el-dialog>
</template>