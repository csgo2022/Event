<script setup>
import { ref, onMounted } from 'vue'
import { Files, CircleCheck, Edit, Folder, Refresh } from '@element-plus/icons-vue'
import { artGetListService } from '@/api/article'
import { artGetChannelsService } from '@/api/article'

// 统计数据
const statistics = ref({
  totalArticles: 0,      // 文章总数
  publishedArticles: 0, // 已发布文章数
  draftArticles: 0,     // 草稿文章数
  totalCategories: 0    // 分类总数
})

// 分类统计列表
const categoryStats = ref([])
const loading = ref(false)

/**
 * 获取进度条颜色
 */
const getProgressColor = (count) => {
  if (count === 0) return '#909399'
  if (count < 5) return '#e6a23c'
  if (count < 10) return '#409eff'
  return '#67c23a'
}

/**
 * 获取统计数据
 */
const getStatistics = async () => {
  loading.value = true
  try {
    // 获取所有文章（不分页）
    const articleRes = await artGetListService({
      pagenum: 1,
      pagesize: 1000  // 获取足够多的数据
    })
    
    const articles = articleRes.data.data || []
    
    // 计算文章统计
    statistics.value.totalArticles = articles.length
    statistics.value.publishedArticles = articles.filter(article => article.state === '已发布').length
    statistics.value.draftArticles = articles.filter(article => article.state === '草稿').length
    
    // 获取分类列表
    const categoryRes = await artGetChannelsService()
    const categories = categoryRes.data.data || []
    statistics.value.totalCategories = categories.length
    
    // 计算每个分类下的文章数量
    categoryStats.value = categories.map(category => {
      const articleCount = articles.filter(article => article.cate_id === category.id).length
      return {
        id: category.id,
        cate_name: category.cate_name,
        cate_alias: category.cate_alias,
        article_count: articleCount
      }
    }).sort((a, b) => b.article_count - a.article_count) // 按文章数量降序排列
    
  } catch (error) {
    console.error('获取统计数据失败:', error)
    ElMessage.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  getStatistics()
})
</script>

<template>
  <page-container title="数据统计">
    <div v-loading="loading" class="statistics-container">
      <!-- 统计卡片区域 -->
      <el-row :gutter="20" class="statistics-cards">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-icon" style="background-color: #409eff;">
                <el-icon :size="30"><Files /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ statistics.totalArticles }}</div>
                <div class="stat-label">文章总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-icon" style="background-color: #67c23a;">
                <el-icon :size="30"><CircleCheck /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ statistics.publishedArticles }}</div>
                <div class="stat-label">已发布</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-icon" style="background-color: #e6a23c;">
                <el-icon :size="30"><Edit /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ statistics.draftArticles }}</div>
                <div class="stat-label">草稿</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-item">
              <div class="stat-icon" style="background-color: #f56c6c;">
                <el-icon :size="30"><Folder /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ statistics.totalCategories }}</div>
                <div class="stat-label">分类总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 分类统计表格 -->
      <el-card class="category-stats-card" style="margin-top: 20px;">
        <template #header>
          <div class="card-header">
            <span>分类文章统计</span>
            <el-button type="primary" :icon="Refresh" circle @click="getStatistics"></el-button>
          </div>
        </template>
        <el-table :data="categoryStats" stripe>
          <el-table-column type="index" label="序号" width="80" align="center"></el-table-column>
          <el-table-column label="分类名称" prop="cate_name" align="center"></el-table-column>
          <el-table-column label="分类别名" prop="cate_alias" align="center"></el-table-column>
          <el-table-column label="文章数量" prop="article_count" align="center">
            <template #default="{ row }">
              <el-tag :type="row.article_count > 0 ? 'success' : 'info'">
                {{ row.article_count }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="占比" align="center">
            <template #default="{ row }">
              <el-progress 
                :percentage="statistics.totalArticles > 0 ? Math.round((row.article_count / statistics.totalArticles) * 100) : 0"
                :color="getProgressColor(row.article_count)"
              ></el-progress>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 数据概览 -->
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>发布状态分布</span>
            </template>
            <div class="status-distribution">
              <div class="status-item">
                <div class="status-label">已发布</div>
                <el-progress 
                  :percentage="statistics.totalArticles > 0 ? Math.round((statistics.publishedArticles / statistics.totalArticles) * 100) : 0"
                  color="#67c23a"
                ></el-progress>
                <div class="status-value">{{ statistics.publishedArticles }} 篇</div>
              </div>
              <div class="status-item">
                <div class="status-label">草稿</div>
                <el-progress 
                  :percentage="statistics.totalArticles > 0 ? Math.round((statistics.draftArticles / statistics.totalArticles) * 100) : 0"
                  color="#e6a23c"
                ></el-progress>
                <div class="status-value">{{ statistics.draftArticles }} 篇</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>数据概览</span>
            </template>
            <div class="overview-list">
              <div class="overview-item">
                <span class="overview-label">文章总数：</span>
                <span class="overview-value">{{ statistics.totalArticles }} 篇</span>
              </div>
              <div class="overview-item">
                <span class="overview-label">已发布：</span>
                <span class="overview-value" style="color: #67c23a;">{{ statistics.publishedArticles }} 篇</span>
              </div>
              <div class="overview-item">
                <span class="overview-label">草稿：</span>
                <span class="overview-value" style="color: #e6a23c;">{{ statistics.draftArticles }} 篇</span>
              </div>
              <div class="overview-item">
                <span class="overview-label">分类总数：</span>
                <span class="overview-value">{{ statistics.totalCategories }} 个</span>
              </div>
              <div class="overview-item">
                <span class="overview-label">平均每分类：</span>
                <span class="overview-value">
                  {{ statistics.totalCategories > 0 ? Math.round((statistics.totalArticles / statistics.totalCategories) * 10) / 10 : 0 }} 篇
                </span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </page-container>
</template>


<style lang="scss" scoped>
.statistics-container {
  padding: 20px;
}

.statistics-cards {
  margin-bottom: 20px;
}

.stat-card {
  .stat-item {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
    }
    
    .stat-content {
      flex: 1;
      
      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 8px;
      }
      
      .stat-label {
        font-size: 14px;
        color: #909399;
      }
    }
  }
}

.category-stats-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.status-distribution {
  .status-item {
    margin-bottom: 20px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .status-label {
      font-size: 14px;
      color: #606266;
      margin-bottom: 8px;
    }
    
    .status-value {
      font-size: 14px;
      color: #909399;
      margin-top: 8px;
      text-align: right;
    }
  }
}

.overview-list {
  .overview-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #ebeef5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .overview-label {
      font-size: 14px;
      color: #606266;
    }
    
    .overview-value {
      font-size: 16px;
      font-weight: bold;
      color: #303133;
    }
  }
}
</style>

