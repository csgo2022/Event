<script setup>
import {
  Delete,
  Edit
} from '@element-plus/icons-vue'
import ChannelEdit from '@/views/article/components/ChannelEdit.vue'
import { onMounted, ref } from 'vue'
import { artDelChannelService, artGetChannelsService } from '@/api/article.js'
const channelList = ref([])
const loading = ref(false)
const dialog = ref()
/**
 * 获取文章分类
 */
const getChannelList = async () =>{
  loading.value = true
  const res = await artGetChannelsService()
  channelList.value = res.data.data
  loading.value = false
}

onMounted(()=>{
  getChannelList()
})

/**
 * 添加文章分类
 */
const onAddChannel = () =>{
  dialog.value.open({})
}

/**
 * 编辑文章分类
 * @param {*} row 
 * @param {*} $index 
 */
const onEditChannel = (row, $index) =>{
  dialog.value.open(row)
}

/**
 * 删除文章分类
 * @param {*} row 
 * @param {*} $index 
 */
const onDelChannel =  async (row, $index) =>{
  await ElMessageBox.confirm('你确定删除文章分类吗？','温馨提示',{
    type: 'warning',
    confirmButtonText: '确认',
    cancelButtonText: '取消'
  })
  await artDelChannelService(row.id)
  ElMessage.success('删除成功！')
  getChannelList()
}

const onSuccess = () => {
  getChannelList()
}
</script>
<template>
  <page-container title="文章分类">
    <template #extra>
      <el-button type="primary" @click="onAddChannel()">添加分类</el-button>
    </template>
    <!--
      注意：表格里面只包含el-table和el-table-column一个是表格一个是表格的列。
        el-table：表格
          1. :data="tableData" data数据。
          2. stripe 表格是否带背景，花纹。
          3. v-loading="loading" 这个加载效果是页面加载的时候或请求数据的时候出现。所以需要定义一个变量。
            - 例如：v-loading="true" 如果这个设置为 true 则会一直出现加载 loading。
            - 所以，我们需要将它设置成一个变量，在表格加载或者请求数据的时候（开启loading设置为true）出现 loading 效果。
        el-table-column：列名
          1. prop 对应数据的键名，也就是属性。
          2. lable 表格属性。
          3. type="index" 给表格加上序号，从1开始。
          4. 自定义列通过默认插槽去定义。
     -->
    <el-table v-loading="loading" :data="channelList" stripe style="width: 100%">
      <el-table-column type="index" prop="date" label="序号" width="100" />
      <el-table-column prop="cate_name" label="分类名称" />
      <el-table-column prop="cate_alias" label="分类别名" />
      <el-table-column prop="address" label="操作" width="150">
        <!-- row 就是 channelList 的一项，$index 下标。 
              - circle 标识按钮是圆形的。
              - plain 表示按钮是镂空效果（比如一个按钮是红色，它不是整体的是红色，而是图标加边框是黄色）。
        -->
        <template #default="{ row, $index }">
          <el-button @click="onEditChannel(row, $index)" type="primary" :icon="Edit" circle plain></el-button>
          <el-button @click="onDelChannel(row, $index)" type="danger" :icon="Delete" circle plain></el-button>
        </template>
      </el-table-column>
      <!-- 插槽，数据为空图标，必须使用 #empty （当列表数据为空的时候显示）-->
      <template #empty>
        <el-empty description="暂无数据"></el-empty>
      </template>
    </el-table>

    <ChannelEdit ref="dialog" @success="onSuccess"></ChannelEdit>
  </page-container>
</template>

<style lang="scss" scoped>

</style>