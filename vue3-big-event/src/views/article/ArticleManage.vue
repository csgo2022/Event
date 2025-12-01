<script setup>
import {
  Delete,
  Edit
} from '@element-plus/icons-vue'
import { ref } from 'vue'
import ChannelSelect from './components/ChannelSelect.vue'
import ArticleEdit from './components/ArticleEdit.vue'
import { artGetListService, artDelService } from '@/api/article'
import { formatTime } from '@/utils/format'
import { ElMessageBox } from 'element-plus'
const articleList = ref([]) // 文章列表
const total = ref(0) // 文章总条数，默认值是0
const loading = ref(false) // loading 状态

// 定义请求参数对象
const params = ref({
  pagenum: 1,  // 当前页
  pagesize: 5, // 每页显示条数
  cate_id: '',
  state: ''
})

/**
 * 基于 params 对象参数获取文章列表
 */
const getArticleList = async ()=>{
  loading.value = true
  const res = await artGetListService(params.value)
  // console.log(res)
  articleList.value = res.data.data
  total.value = res.data.total

  loading.value = false
}
getArticleList()

/**
 * 处理分页逻辑
 * @param {*} size 每页显示条数
 */
const onSizeChange = (size) =>{
  // 只要是每页的条数发生了变化，那么原本正在访问的当前页意义不大了，数据大概已经不在当前页了。
  // 重新从第一页渲染即可。
  params.value.pagenum = 1
  params.value.pagesize = size
  // 基于最新的当前页和每页条数，渲染数据。
  getArticleList()
}

/**
 * 处理分页逻辑
 * @param {*} page 页码变化
 */
const onCurrentChange = (page) =>{
  // 更新当前页
  params.value.pagenum = page
  // 基于最新的当前页渲染数据
  getArticleList()
}

/**
 * 搜索逻辑 => 按照最新的条件，重新检索，从第一页开始展示
 */
const onSearch = () =>{
  params.value.pagenum = 1   // 重置页码
  getArticleList()
}

/**
 * 重置逻辑 => 将筛选条件清空，重新检索，从第一页开始展示
 */
const onReset = () =>{
  params.value.pagenum = 1   // 重置页码
  params.value.cate_id = ''
  params.value.state = ''
  getArticleList()
}


const articleEditRef = ref()

/**
 * 添加文章
 */
const onAddArticle = () =>{
  articleEditRef.value.open({})
}

/**
 * 编辑文章
 * @param {*} row 
 */
const onEditArticle = (row) => {
  articleEditRef.value.open(row)
}

/**
 * 删除文章
 * @param {*} row 
 */
const onDeleteArticle = async (row) => {
  await ElMessageBox.confirm('此操作将永久删除文章，是否继续', {
    confirmButtonText: '取消',
    confirmButtonText: '确定',
    type: 'warning'
  })
  await artDelService(row.id)
  ElMessage.success('删除成功！')
  getArticleList()
}

/**
 * 添加/编辑成功的回调
 * @param {*} type 状态，添加/编辑
 */
const onSuccess = (type) =>{
  if(type === 'add'){
    // 如果是添加文章，需要渲染最后一页，因为文章添加之后添加是最后一条。
    // 注意：页码计算最后一页 总条数+1 / 每页显示的条数 计算出来是一个小数，需要向上取整。
    const lastPage = Math.ceil((total.value + 1) / params.value.pagesize)
    // 更新成最大页码数，再渲染
    params.value.pagenum = lastPage
  }
  // 如果是编辑文章，那就显示当前页，不涉及页码修改
  // 无论是添加还是编辑都是需要调用 getArticleList 的，所以直接去掉 else。
  getArticleList()
}

</script>
<!-- 
  页面解构划分：
    1. 表单区域
      :inline = "true" 让多个el-form-item在一行中显示。inline 后面不给值默认就是 true。
    2. 表格区域
    3. 分页区域
 -->
<template>
  <page-container title="文章管理">
    <template #extra>
      <el-button type="primary" @click="onAddArticle">添加文章</el-button>
    </template>
    <!-- 表单区域 -->
    <el-form inline>
      <el-form-item label="文章分类:">
        <!-- 
          ChannelSelect 组件
            vue2 => v-model :value 和 @input 的简写
            vue3 => v-model :modelValue 和 @update:modelValue 的简写
        -->
        <ChannelSelect v-model="params.cate_id" width="15rem"></ChannelSelect>
      </el-form-item>
      <el-form-item label="发布状态:">
        <el-select v-model="params.state" style="width: 15rem" size="large">
          <!-- el-option 中的 value 本来是用数字表示的，但是在接口文档中就是使用文字标识的。所以这里使用文字标识。 -->
          <el-option label="已发布" value="已发布"></el-option>
          <el-option label="草稿" value="草稿"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="onSearch" type="primary">搜索</el-button>
        <el-button @click="onReset">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- 表格区域 -->
    <el-table :data="articleList" v-loading="loading">
      <el-table-column label="文章标题" prop="title">
        <!-- 作用域插槽 -->
        <template #default="{ row }">
          <el-link type="primary" :underline="false">{{ row.title }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="分类" prop="cate_name"></el-table-column>
      <el-table-column label="发表时间" prop="pub_date">
        <template #default="{ row }">
          {{ formatTime(row.pub_date) }}
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="state"></el-table-column>
      <el-table-column label="操作">
        <!-- 作用域插槽，这里需要进行文章删除，修改需要用到 id，所以利用作用域插槽可以获取 row。 -->
        <template #default="{ row }">
          <el-button type="primary" :icon="Edit" circle plain @click="onEditArticle(row)"></el-button>
          <el-button type="danger" :icon="Delete" circle plain @click="onDeleteArticle(row)"></el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页区域 -->
    <el-pagination
      v-model:current-page="params.pagenum"
      v-model:page-size="params.pagesize"
      :page-sizes="[2, 3, 5, 10]"
      :background="true"
      layout="jumper, total, sizes, prev, pager, next"
      :total="total"
      @size-change="onSizeChange"
      @current-change="onCurrentChange"
      style="margin-top: 20px; justify-content: flex-end;"
    />
    <!-- 抽屉组件：添加编辑文章的抽屉 -->
    <ArticleEdit ref="articleEditRef" @success="onSuccess"></ArticleEdit>
  </page-container>
</template>

<style lang="scss" scoped>

</style>