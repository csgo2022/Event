<script setup>
import { ref } from 'vue'
import ChannelSelect from './ChannelSelect.vue'
import { Plus } from '@element-plus/icons-vue'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import axios from 'axios'

import { baseURL } from '@/utils/request'

import { artPublishService, artGetDetailService, artEditService } from '@/api/article'
import { ElMessage } from 'element-plus'

// 控制抽屉组件的显示或隐藏
const visibleDrawer = ref(false)

// 默认表单数据
const defaultForm = {
  title: '',       // 文章标题
  cate_id: '',     // 分类Id
  cover_img: '',   // 封面图片 file 对象
  content: '',     // 文章内容
  state: ''        // 文章状态
}

// 准备表单数据
const formModel = ref({
  ...defaultForm
})

// 图片上传相关逻辑
const imgUrl = ref('')

// 图片上传本地预览
const onSelectFile = ( uploadFile ) =>{
  // console.log(uploadFile) 打印出来的是一个文件对象，文件对象里面有一个 raw。
  imgUrl.value = URL.createObjectURL(uploadFile.raw)  // 实现本地图片预览
  // 立刻将图片对象，存入formModel.value.cover_img用于后面的提交
  formModel.value.cover_img = uploadFile.raw
}

// 提交：文章已发布/草稿
const emit = defineEmits(['success'])
/**
 * 添加文章：发布/草稿
 * @param {*} state 
 */
const onPublish = async (state) =>{
  // 将文章状态存储到 formModel 中
  formModel.value.state = state

  // 注意：当前的接口需要的是 formData 对象，需要将普通对象转换成 formData 对象。
  const fd = new FormData()
  for(let key in formModel.value) {
    fd.append(key, formModel.value[key])
  }
  // 发送请求
  if(formModel.value.id){
    // 编辑操作
    await artEditService(fd)
    ElMessage.success('修改成功！')
    visibleDrawer.value = false
    emit('success', 'edit')
  }else{
    // 添加文章
    await artPublishService(fd)
    ElMessage.success('添加成功！')
    // 关闭抽屉
    visibleDrawer.value = false

    // 文章添加成功是需要通知父组件的，添加成功
    emit('success', 'add')
  }
}

// 添加文章弹层：
//   1. 需求：弹层在添加文章和编辑文章的时候都是需要用到的，所以在这里将它抽出来成一个组件，便于复用。
//   2. 组件对外暴露一个方法，open 方法。基于 open 传来的参数去区分到底是添加还是编辑。
//     - 调用 open({}) 传过来的是一个空对象，这个时候表示需要添加分类，无需回显。
//     - open({ id, cate_name, ......}) 说明是编辑文章，表单渲染需要回显。
//     - open() 调用后，可以打开抽屉

const editorRef = ref()
const open = async (row) =>{
  visibleDrawer.value = true  // 显示抽屉
  if(row.id){
    // 需要基于 row.id 发送请求，获取编辑对应的详情数据，进行回显。
    const res = await artGetDetailService(row.id)
    // 编辑文章回显数据
    formModel.value = res.data.data
    // 回显图片需要单独处理
    imgUrl.value = baseURL + formModel.value.cover_img

    // 注意：提交后台（编辑完提交后台），需要的数据格式是 file 对象格式
    // 需要将网络图片地址 => 转换成 file 对象，存储起来，便于编辑提交。
    const file =  await imageUrlToFileObject(imgUrl.value, formModel.value.cover_img)
    formModel.value.cover_img = file

  }else{
    // 添加文章，添加前需要重置表单，基于默认数据重置表单数据
    formModel.value = {
      ...defaultForm
    }
    // 上面重置了表单数据，但是图片地址是本地预览，而不是 formModel 中的数据，而是一个 imgUrl。
    // 另外一个就是 富文本编辑器内容 需要手动重置。
    imgUrl.value = ''
    // 注意：采用富文本编辑器里面的方法setHTML('')去重置编辑器内容。
    editorRef.value.setHTML('')
  }
  // console.log(row)
}

/**
 * 将网络图片地址转换为 File 对象函数
 * @param {*} imageUrl 
 * @param {*} filename 
 */
async function imageUrlToFileObject(imageUrl, filename){
  try {
    // 使用 axios 下载图片数据
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' })

    // 将下载数据转换成 Blob 对象
    const blob = new Blob([response.data],{
      type: response.headers['content-type']
    })

    // 创建 File 对象
    const file = new File([blob], filename,{
      type: response.headers(['content-type'])
    })

    return file

  }catch(error){
    console.log('Error converting image URL to File object', error)
    return null
  }
}


defineExpose({
  open
})
</script>

<template>
  <el-drawer v-model="visibleDrawer" :title="formModel.id ? '编辑文章': '添加文章'" direction="rtl" size="50%">
    <el-form :model="formModel" ref="formRef" label-width="100px">
      <el-form-item label="文章标题" prop="title">
        <el-input v-model="formModel.title" placeholder="请输入文章标题" minlength="1" maxlength="10"></el-input>
      </el-form-item>
      <el-form-item label="文章分类" prop="cate_id">
        <ChannelSelect v-model="formModel.cate_id" wwidth="100%"></ChannelSelect>
      </el-form-item>
      <el-form-item label="文章封面" prop="conver_img">
        <!-- 此处需要关闭 element-plus 的自动上传：
          1. 不需要配置 action ，action 是选择图片后自动上传。
            - :auto-upload="false" 关闭自动上传。
          2. 图片只需要做前端的本地预览即可，不需要在提交前上传图片。
          3. 语法：URL.createObjectURL(...)创建本地预览的地址，来预览。
        -->
        <el-upload class="avatar-uploader" :show-file-list="false" :auto-upload="false" :on-change="onSelectFile">
          <img v-if="imgUrl" :src="imgUrl" class="avatar" />
          <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
        </el-upload>
      </el-form-item>
      <el-form-item label="文章内容" proo="content">
        <div class="editor">
          <QuillEditor ref="editorRef" theme="snow" v-model:content="formModel.content" content-type="html" />
        </div>
      </el-form-item>
      <el-form-item>
        <el-button @click="onPublish('已发布')" type="primary">发布</el-button>
        <el-button @click="onPublish('草稿')" type="info">草稿</el-button>
      </el-form-item>
    </el-form>
  </el-drawer>
</template>

<style lang="scss" scoped>
.avatar-uploader{
  :deep(){
    .avatar {
      width: 178px;
      height: 178px;
      display: block;
    }

    .el-upload {
      border: 1px dashed var(--el-border-color);
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: var(--el-transition-duration-fast);
    }

    .el-upload:hover {
      border-color: var(--el-color-primary);
    }

    .el-icon.avatar-uploader-icon {
      font-size: 28px;
      color: #8c939d;
      width: 178px;
      height: 178px;
      text-align: center;
    }
  }
}

.editor {
  width: 100%;
  :deep(.ql-editor){
    min-height: 200px;
  }
}

</style>