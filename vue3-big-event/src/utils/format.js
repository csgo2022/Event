// dayjs 在实际开发中是需要装包的，但是在 element-plus 中不需要装包，因为它内置了。
import { dayjs } from "element-plus"

/**
 * 时间格式化
 * @param {*} time 
 * @returns 
 */
export const formatTime = (time) =>{
  return dayjs(time).format('YYYY年MM月DD日')
}