import request from '@/utils/request.js'

/**
 * 获取统计数据
 * @returns 
 */
export const getStatisticsService = () => {
  return request.get('/my/statistics')
}

/**
 * 获取文章统计（总数、已发布、草稿）
 * @returns 
 */
export const getArticleStatisticsService = () => {
  return request.get('/my/article/statistics')
}

/**
 * 获取分类统计（每个分类下的文章数量）
 * @returns 
 */
export const getCategoryStatisticsService = () => {
  return request.get('/my/cate/statistics')
}

