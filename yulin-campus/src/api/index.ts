/**
 * 榆林学院智慧校园助手 - API 服务层
 * 支持后端 API 和本地存储双模式
 */

// API 配置 - 可根据环境调整
const getApiBaseUrl = (): string => {
  // 检测是否在 Capacitor/移动端环境
  const isCapacitor = typeof (window as any).Capacitor !== 'undefined'

  if (isCapacitor) {
    // 移动端：尝试使用配置的服务器地址，否则使用本地模式
    const savedUrl = localStorage.getItem('api_server_url')
    if (savedUrl) return savedUrl
    // 默认使用本地模式（不连接后端）
    return ''
  }

  // 开发环境
  return 'http://localhost:8000/api'
}

// 本地存储键名
const STORAGE_KEYS = {
  courses: 'yulin_courses',
  competitions: 'yulin_competitions',
  notices: 'yulin_notices',
  places: 'yulin_places',
  user: 'yulin_user',
  initialized: 'yulin_initialized',
}

// ==================== 本地存储工具 ====================
const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch {
      return defaultValue
    }
  },
  set: <T>(key: string, value: T): void => {
    localStorage.setItem(key, JSON.stringify(value))
  },
}

// ==================== 初始化默认数据 ====================
function initializeDefaultData() {
  if (storage.get(STORAGE_KEYS.initialized, false)) return

  // 默认课程
  const defaultCourses: Course[] = [
    { id: 1, course_name: '数据结构', teacher: '张教授', location: '教学楼A301', time_start: '08:00', time_end: '09:40', day_of_week: 1, color_index: 0, notification: true },
    { id: 2, course_name: '操作系统', teacher: '李老师', location: '实验楼B202', time_start: '10:00', time_end: '11:40', day_of_week: 1, color_index: 1, notification: true },
    { id: 3, course_name: '计算机网络', teacher: '王老师', location: '教学楼C105', time_start: '14:00', time_end: '15:40', day_of_week: 1, color_index: 2, notification: true },
    { id: 4, course_name: '离散数学', teacher: '刘教授', location: '教学楼B201', time_start: '08:00', time_end: '09:40', day_of_week: 2, color_index: 3, notification: true },
    { id: 5, course_name: '算法设计', teacher: '陈老师', location: '实验楼A101', time_start: '10:00', time_end: '11:40', day_of_week: 2, color_index: 4, notification: true },
    { id: 6, course_name: '编译原理', teacher: '赵教授', location: '教学楼C301', time_start: '08:00', time_end: '09:40', day_of_week: 3, color_index: 5, notification: true },
    { id: 7, course_name: '体育课', teacher: '孙老师', location: '体育馆', time_start: '14:00', time_end: '15:40', day_of_week: 3, color_index: 6, notification: true },
    { id: 8, course_name: '数据库原理', teacher: '周老师', location: '实验楼B301', time_start: '10:00', time_end: '11:40', day_of_week: 4, color_index: 7, notification: true },
    { id: 9, course_name: '软件工程', teacher: '吴教授', location: '教学楼A401', time_start: '08:00', time_end: '09:40', day_of_week: 5, color_index: 8, notification: true },
    { id: 10, course_name: '人工智能', teacher: '郑老师', location: '实验楼C201', time_start: '14:00', time_end: '15:40', day_of_week: 5, color_index: 9, notification: true },
  ]

  // 默认竞赛
  const defaultCompetitions: Competition[] = [
    { id: 1, name: '2026年大学生数学建模竞赛', level: '国家级', category: '数学类', status: '报名中', deadline: '2026-03-15', prize: '一等奖: ¥5000', description: '培养大学生创新意识和团队协作精神', participants: 128, url: 'https://www.mcm.edu.cn' },
    { id: 2, name: '陕西省大学生程序设计竞赛', level: '省级', category: '计算机类', status: '报名中', deadline: '2026-03-20', prize: '一等奖: ¥3000', description: '展现编程能力，提升算法水平', participants: 256, url: 'https://www.sxs.edu.cn' },
    { id: 3, name: '榆林学院创新创业大赛', level: '校级', category: '创新创业', status: '进行中', deadline: '2026-04-01', prize: '创业基金: ¥10000', description: '激发创新思维，培育优质创业项目', participants: 89, url: 'https://www.yulinu.edu.cn' },
    { id: 4, name: '全国大学生英语竞赛', level: '国家级', category: '语言类', status: '报名中', deadline: '2026-03-10', prize: '一等奖: ¥2000', description: '提高英语应用能力', participants: 342, url: 'https://www.chinaneccs.cn' },
    { id: 5, name: '陕西省高校机器人大赛', level: '省级', category: '科技类', status: '已结束', deadline: '2026-02-01', prize: '一等奖: ¥4000', description: '机器人设计与编程实践', participants: 156, url: '' },
  ]

  // 默认通知
  const defaultNotices: Notice[] = [
    { id: 1, title: '关于举办2026年大学生数学建模竞赛的通知', category: '竞赛通知', content: '为培养大学生创新意识和团队协作精神，现举办2026年大学生数学建模竞赛。', date: '2026-02-22', is_read: false, is_pinned: true },
    { id: 2, title: '图书馆开放时间调整通知', category: '通知', content: '图书馆现调整开放时间：周一至周五8:00-22:00，周六周日9:00-21:00。', date: '2026-02-21', is_read: false, is_pinned: false },
    { id: 3, title: '期末考试成绩查询通知', category: '教务通知', content: '期末考试成绩现已公布，请登录教务系统查询。', date: '2026-02-20', is_read: true, is_pinned: false },
    { id: 4, title: '关于举办职业生涯规划讲座的通知', category: '活动通知', content: '学校将举办职业生涯规划专题讲座，欢迎参加。', date: '2026-02-19', is_read: true, is_pinned: false },
  ]

  // 默认地点
  const defaultPlaces: Place[] = [
    { id: 1, name: '逸夫图书馆', category: '教学', building: '图书馆', floor: '1-5层', description: '藏书百万册，提供自习室', coordinates: { x: 50, y: 20 } },
    { id: 2, name: '1号教学楼', category: '教学', building: '教学区北', floor: '1-5层', description: '基础教学楼', coordinates: { x: 25, y: 15 } },
    { id: 3, name: '一餐厅', category: '餐饮', building: '餐饮区', floor: '', description: '学生第一食堂', coordinates: { x: 30, y: 50 } },
    { id: 4, name: '体育馆', category: '运动', building: '体育中心', floor: '', description: '室内篮球、羽毛球', coordinates: { x: 70, y: 60 } },
    { id: 5, name: '校医院', category: '医疗', building: '医疗区', floor: '', description: '24小时医疗服务', coordinates: { x: 55, y: 60 } },
  ]

  storage.set(STORAGE_KEYS.courses, defaultCourses)
  storage.set(STORAGE_KEYS.competitions, defaultCompetitions)
  storage.set(STORAGE_KEYS.notices, defaultNotices)
  storage.set(STORAGE_KEYS.places, defaultPlaces)
  storage.set(STORAGE_KEYS.initialized, true)
}

// 初始化
initializeDefaultData()

// ==================== 通用请求方法 ====================
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getApiBaseUrl()

  // 如果没有配置后端地址，抛出错误让调用方使用本地数据
  if (!baseUrl) {
    throw new Error('LOCAL_MODE')
  }

  const url = `${baseUrl}${endpoint}`

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5秒超时

    const response = await fetch(url, { ...config, signal: controller.signal })
    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('API request failed:', error)
    throw error
  }
}

// ==================== 类型定义 ====================
export interface User {
  id: number
  username: string
  name: string
  email?: string
}

export interface LoginResponse {
  success: boolean
  message: string
  user?: User
}

export interface Course {
  id: number
  course_name: string
  teacher?: string
  location?: string
  time_start: string
  time_end?: string
  day_of_week: number
  color_index: number
  notification: boolean
}

export interface Competition {
  id: number
  name: string
  level: string
  category: string
  status: string
  deadline?: string
  prize?: string
  description?: string
  participants: number
  url?: string
}

export interface Notice {
  id: number
  title: string
  category: string
  content?: string
  date: string
  is_read: boolean
  is_pinned: boolean
  url?: string
}

export interface Place {
  id: number
  name: string
  category: string
  building?: string
  floor?: string
  description?: string
  coordinates: { x: number; y: number }
}

export interface Weather {
  condition: string
  temp: number
  humidity: number
  wind: string
  city: string
}

export interface DashboardStats {
  today_courses: number
  unread_notices: number
  active_competitions: number
  week_number: number
}

export interface UserStats {
  total_competitions: number
  awards: number
  first_prizes: number
  ranking: number
}

// ==================== 认证 API ====================
export const authApi = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    try {
      return await request<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
    } catch {
      // 本地模式：简单验证
      if (username && password) {
        const user = { id: 1, username, name: `用户${username}`, email: '' }
        storage.set(STORAGE_KEYS.user, user)
        return { success: true, message: '登录成功', user }
      }
      return { success: false, message: '用户名或密码错误' }
    }
  },

  register: async (username: string, password: string) => {
    try {
      return await request<{ success: boolean; message: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
    } catch {
      // 本地模式：直接成功
      return { success: true, message: '注册成功' }
    }
  },
}

// ==================== 仪表盘 API ====================
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    try {
      return await request<DashboardStats>('/dashboard/stats')
    } catch {
      // 本地模式：计算统计数据
      const today = new Date().getDay() || 7
      const courses = storage.get<Course[]>(STORAGE_KEYS.courses, [])
      const notices = storage.get<Notice[]>(STORAGE_KEYS.notices, [])
      const competitions = storage.get<Competition[]>(STORAGE_KEYS.competitions, [])

      return {
        today_courses: courses.filter(c => c.day_of_week === today).length,
        unread_notices: notices.filter(n => !n.is_read).length,
        active_competitions: competitions.filter(c => c.status !== '已结束').length,
        week_number: Math.min(Math.ceil((new Date().getTime() - new Date(new Date().getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000)), 20),
      }
    }
  },

  getWeather: async (): Promise<Weather> => {
    try {
      return await request<Weather>('/dashboard/weather')
    } catch {
      // 本地模式：返回模拟天气
      const conditions = ['晴', '多云', '阴']
      return {
        condition: conditions[Math.floor(Math.random() * conditions.length)],
        temp: Math.floor(Math.random() * 10) + 15,
        humidity: Math.floor(Math.random() * 20) + 40,
        wind: `东南风 ${Math.floor(Math.random() * 3) + 1}级`,
        city: '榆林',
      }
    }
  },
}

// ==================== 课程 API ====================
export const courseApi = {
  getAll: async (day?: number): Promise<Course[]> => {
    try {
      const params = day ? `?day=${day}` : ''
      return await request<Course[]>(`/courses${params}`)
    } catch {
      // 本地模式
      const courses = storage.get<Course[]>(STORAGE_KEYS.courses, [])
      if (day) {
        return courses.filter(c => c.day_of_week === day).sort((a, b) => a.time_start.localeCompare(b.time_start))
      }
      return courses.sort((a, b) => a.day_of_week - b.day_of_week || a.time_start.localeCompare(b.time_start))
    }
  },

  getToday: async (): Promise<Course[]> => {
    const today = new Date().getDay() || 7
    return courseApi.getAll(today)
  },

  create: async (course: Omit<Course, 'id' | 'notification'>): Promise<Course> => {
    try {
      return await request<Course>('/courses', {
        method: 'POST',
        body: JSON.stringify(course),
      })
    } catch {
      // 本地模式：添加到本地存储
      const courses = storage.get<Course[]>(STORAGE_KEYS.courses, [])
      const maxId = courses.reduce((max, c) => Math.max(max, c.id), 0)
      const newCourse: Course = {
        ...course,
        id: maxId + 1,
        notification: true,
      }
      courses.push(newCourse)
      storage.set(STORAGE_KEYS.courses, courses)
      return newCourse
    }
  },

  delete: async (id: number): Promise<{ success: boolean }> => {
    try {
      return await request<{ success: boolean }>(`/courses/${id}`, {
        method: 'DELETE',
      })
    } catch {
      // 本地模式：从本地存储删除
      const courses = storage.get<Course[]>(STORAGE_KEYS.courses, [])
      const filtered = courses.filter(c => c.id !== id)
      storage.set(STORAGE_KEYS.courses, filtered)
      return { success: true }
    }
  },

  toggleNotification: async (id: number, enabled: boolean): Promise<{ success: boolean; notification: boolean }> => {
    try {
      return await request<{ success: boolean; notification: boolean }>(`/courses/${id}/notification?enabled=${enabled}`, {
        method: 'PUT',
      })
    } catch {
      // 本地模式：更新本地存储
      const courses = storage.get<Course[]>(STORAGE_KEYS.courses, [])
      const index = courses.findIndex(c => c.id === id)
      if (index !== -1) {
        courses[index].notification = enabled
        storage.set(STORAGE_KEYS.courses, courses)
      }
      return { success: true, notification: enabled }
    }
  },
}

// ==================== 竞赛 API ====================
export const competitionApi = {
  getAll: async (level?: string, status?: string): Promise<Competition[]> => {
    try {
      // 优先尝试获取实时数据
      const realtimeComps = await request<any[]>('/realtime/competitions')
      let competitions: Competition[] = realtimeComps.map((c, index) => ({
        id: index + 1,
        name: c.name,
        level: c.level,
        category: c.category,
        status: c.status,
        deadline: c.deadline,
        prize: c.prize,
        description: c.description,
        participants: c.participants,
        url: c.url,
        notification: true,
      }))

      if (level && level !== '全部') {
        competitions = competitions.filter(c => c.level === level)
      }
      if (status && status !== '全部') {
        competitions = competitions.filter(c => c.status === status)
      }

      // 缓存到本地
      storage.set(STORAGE_KEYS.competitions, competitions)
      return competitions
    } catch {
      // 本地模式
      let competitions = storage.get<Competition[]>(STORAGE_KEYS.competitions, [])
      if (level && level !== '全部') {
        competitions = competitions.filter(c => c.level === level)
      }
      if (status && status !== '全部') {
        competitions = competitions.filter(c => c.status === status)
      }
      return competitions
    }
  },

  register: async (id: number): Promise<{ success: boolean; message: string }> => {
    // 竞赛报名现在是直接跳转URL，此方法保留但不再使用
    return { success: true, message: '请通过报名链接进行报名' }
  },
}

// ==================== 通知 API ====================
export const noticeApi = {
  getAll: async (category?: string, unreadOnly?: boolean): Promise<Notice[]> => {
    try {
      // 优先尝试获取实时通知
      const realtimeNotices = await request<any[]>('/realtime/notices')
      if (realtimeNotices && realtimeNotices.length > 0) {
        const notices: Notice[] = realtimeNotices.map((n, index) => ({
          id: index + 1,
          title: n.title,
          category: n.category || '通知',
          content: n.content || n.title,
          date: n.date,
          is_read: false,
          is_pinned: index === 0,
          url: n.url,
        }))
        // 缓存到本地
        storage.set(STORAGE_KEYS.notices, notices)

        let filtered = notices
        if (category && category !== '全部') {
          filtered = filtered.filter(n => n.category === category)
        }
        if (unreadOnly) {
          filtered = filtered.filter(n => !n.is_read)
        }
        return filtered.sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0) || b.date.localeCompare(a.date))
      }
      throw new Error('No realtime data')
    } catch {
      // 本地模式
      let notices = storage.get<Notice[]>(STORAGE_KEYS.notices, [])
      if (category && category !== '全部') {
        notices = notices.filter(n => n.category === category)
      }
      if (unreadOnly) {
        notices = notices.filter(n => !n.is_read)
      }
      return notices.sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0) || b.date.localeCompare(a.date))
    }
  },

  getById: async (id: number): Promise<Notice> => {
    try {
      return await request<Notice>(`/notices/${id}`)
    } catch {
      // 本地模式
      const notices = storage.get<Notice[]>(STORAGE_KEYS.notices, [])
      const notice = notices.find(n => n.id === id)
      if (!notice) throw new Error('通知不存在')
      return notice
    }
  },

  markAsRead: async (id: number): Promise<{ success: boolean }> => {
    try {
      return await request<{ success: boolean }>(`/notices/${id}/read`, {
        method: 'PUT',
      })
    } catch {
      // 本地模式
      const notices = storage.get<Notice[]>(STORAGE_KEYS.notices, [])
      const index = notices.findIndex(n => n.id === id)
      if (index !== -1) {
        notices[index].is_read = true
        storage.set(STORAGE_KEYS.notices, notices)
      }
      return { success: true }
    }
  },

  markAllAsRead: async (): Promise<{ success: boolean }> => {
    try {
      return await request<{ success: boolean }>('/notices/read-all', {
        method: 'PUT',
      })
    } catch {
      // 本地模式
      const notices = storage.get<Notice[]>(STORAGE_KEYS.notices, [])
      notices.forEach(n => n.is_read = true)
      storage.set(STORAGE_KEYS.notices, notices)
      return { success: true }
    }
  },
}

// ==================== 地点 API ====================
export const placeApi = {
  getAll: async (category?: string): Promise<Place[]> => {
    try {
      const params = category && category !== '全部' ? `?category=${category}` : ''
      return await request<Place[]>(`/places${params}`)
    } catch {
      // 本地模式
      let places = storage.get<Place[]>(STORAGE_KEYS.places, [])
      if (category && category !== '全部') {
        places = places.filter(p => p.category === category)
      }
      return places
    }
  },

  getById: async (id: number): Promise<Place> => {
    try {
      return await request<Place>(`/places/${id}`)
    } catch {
      // 本地模式
      const places = storage.get<Place[]>(STORAGE_KEYS.places, [])
      const place = places.find(p => p.id === id)
      if (!place) throw new Error('地点不存在')
      return place
    }
  },
}

// ==================== 用户统计 API ====================
export const userApi = {
  getStats: async (): Promise<UserStats> => {
    try {
      return await request<UserStats>('/user/stats')
    } catch {
      // 本地模式：返回模拟数据
      return {
        total_competitions: 12,
        awards: 8,
        first_prizes: 3,
        ranking: 15,
      }
    }
  },
}

// ==================== 配置 API ====================
export const configApi = {
  setServerUrl: (url: string) => {
    localStorage.setItem('api_server_url', url)
  },
  getServerUrl: (): string => {
    return localStorage.getItem('api_server_url') || ''
  },
  clearServerUrl: () => {
    localStorage.removeItem('api_server_url')
  },
  isLocalMode: (): boolean => {
    return !getApiBaseUrl()
  },
}

// ==================== 默认导出 ====================
export default {
  auth: authApi,
  dashboard: dashboardApi,
  course: courseApi,
  competition: competitionApi,
  notice: noticeApi,
  place: placeApi,
  user: userApi,
  config: configApi,
}
