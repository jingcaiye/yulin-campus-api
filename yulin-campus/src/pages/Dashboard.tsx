import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Clock,
  Bell,
  ChevronRight,
  BookOpen,
  MapPin,
  User,
  Sun,
  CloudSun,
  CloudRain,
  Cloud,
  Trophy,
  Scroll,
  Compass,
  Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { dashboardApi, courseApi, noticeApi, type Course, type Notice, type Weather, type DashboardStats } from '@/api'

const getQuickActions = (stats: DashboardStats | null) => [
  {
    title: '今日课表',
    subtitle: `${stats?.today_courses || 0} 节课`,
    icon: BookOpen,
    color: 'from-[#8B2323] to-[#A80000]',
    lightBg: 'rgba(139, 35, 35, 0.06)',
    path: '/schedule'
  },
  {
    title: '竞赛项目',
    subtitle: `${stats?.active_competitions || 0} 项进行中`,
    icon: Trophy,
    color: 'from-[#C9A227] to-[#D4AF37]',
    lightBg: 'rgba(201, 162, 39, 0.08)',
    path: '/competitions'
  },
  {
    title: '通知公告',
    subtitle: `${stats?.unread_notices || 0} 条未读`,
    icon: Bell,
    color: 'from-[#2D5A4A] to-[#5D7B6F]',
    lightBg: 'rgba(45, 90, 74, 0.06)',
    path: '/notices'
  },
  {
    title: '校园地图',
    subtitle: '探索校园',
    icon: Compass,
    color: 'from-[#4A6B8A] to-[#6B8BA8]',
    lightBg: 'rgba(74, 107, 138, 0.06)',
    path: '/map'
  },
]

const quickActions = getQuickActions(null)

const upcomingClasses = [
  {
    time: '08:00',
    endTime: '09:40',
    name: '数据结构',
    location: '教学楼A301',
    teacher: '张教授',
    accent: '#8B2323'
  },
  {
    time: '10:00',
    endTime: '11:40',
    name: '操作系统',
    location: '实验楼B202',
    teacher: '李老师',
    accent: '#4A6B8A'
  },
  {
    time: '14:00',
    endTime: '15:40',
    name: '计算机网络',
    location: '教学楼C105',
    teacher: '王老师',
    accent: '#2D5A4A'
  },
  {
    time: '16:00',
    endTime: '17:40',
    name: '体育课',
    location: '体育馆',
    teacher: '孙老师',
    accent: '#C9A227'
  },
]

const recentNotices = [
  {
    title: '关于举办2026年大学生数学建模竞赛的通知',
    date: '02-22',
    tag: '竞赛',
    tagColor: '#8B2323'
  },
  {
    title: '图书馆开放时间调整通知',
    date: '02-21',
    tag: '通知',
    tagColor: '#4A6B8A'
  },
  {
    title: '期末考试成绩查询通知',
    date: '02-20',
    tag: '成绩',
    tagColor: '#2D5A4A'
  },
  {
    title: '春季学期选课通知',
    date: '02-19',
    tag: '选课',
    tagColor: '#C9A227'
  },
]

const weatherIcons: Record<string, React.ElementType> = {
  '晴': Sun,
  '多云': CloudSun,
  '阴': Cloud,
  '雨': CloudRain,
}

const weatherData = {
  condition: '晴',
  temp: 18,
  humidity: 45,
  wind: '东南风 3级'
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 6) return { text: '夜深了', emoji: '🌙' }
  if (hour < 9) return { text: '早上好', emoji: '🌅' }
  if (hour < 12) return { text: '上午好', emoji: '☀️' }
  if (hour < 14) return { text: '中午好', emoji: '🌞' }
  if (hour < 18) return { text: '下午好', emoji: '🌤️' }
  if (hour < 22) return { text: '晚上好', emoji: '🌆' }
  return { text: '夜深了', emoji: '🌙' }
}

function getDateInfo() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const day = now.getDate()
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const weekday = weekdays[now.getDay()]

  // 农历计算（简化版）
  const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊']
  const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十']

  // 简单模拟农历（实际应用需要完整算法）
  const lunarMonth = lunarMonths[(month + 1) % 12]
  const lunarDay = lunarDays[(day + 5) % 30]

  return {
    solar: `${year}年${month}月${day}日`,
    weekday: `星期${weekday}`,
    lunar: `${lunarMonth}月${lunarDay}`
  }
}

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [weather, setWeather] = useState<Weather | null>(null)
  const [todayCourses, setTodayCourses] = useState<Course[]>([])
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsData, weatherData, coursesData, noticesData] = await Promise.all([
          dashboardApi.getStats(),
          dashboardApi.getWeather(),
          courseApi.getToday(),
          noticeApi.getAll()
        ])
        setStats(statsData)
        setWeather(weatherData)
        setTodayCourses(coursesData)
        setNotices(noticesData.slice(0, 4))
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const greeting = getGreeting()
  const dateInfo = getDateInfo()
  const weekNumber = stats?.week_number || Math.ceil((currentTime.getTime() - new Date(currentTime.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24 * 7))
  const WeatherIcon = weather ? (weatherIcons[weather.condition] || Sun) : Sun

  // 课程颜色配置
  const courseColors = [
    '#8B2323', '#4A6B8A', '#2D5A4A', '#6B4A8A', '#C9A227',
    '#A80000', '#4A8A6B', '#5D7B6F', '#8A4A6B', '#76604E'
  ]

  return (
    <div className="space-y-8">
      {/* 欢迎横幅 - 书院风格 */}
      <div
        className="relative overflow-hidden rounded-3xl animate-fade-in"
        style={{ background: 'var(--bg-surface)' }}
      >
        {/* 背景装饰 */}
        <div className="absolute inset-0 pattern-cloud opacity-30" />
        <div className="absolute top-0 right-0 w-64 h-64 opacity-[0.03]"
          style={{
            background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
            transform: 'translate(30%, -30%)'
          }}
        />
        <div className="absolute bottom-0 left-0 w-48 h-48 opacity-[0.04]"
          style={{
            background: 'radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)',
            transform: 'translate(-30%, 30%)'
          }}
        />

        {/* 顶部装饰条 */}
        <div className="h-1"
          style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-gold), var(--accent))' }}
        />

        <div className="relative z-10 p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* 左侧问候语 */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{greeting.emoji}</span>
                <h2 className="calligraphy-title text-3xl md:text-4xl" style={{ color: 'var(--text-primary)' }}>
                  {greeting.text}
                </h2>
              </div>

              <p className="text-lg mb-2" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)' }}>
                欢迎回到榆林学院智慧校园
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  {dateInfo.solar} {dateInfo.weekday}
                </span>
                <span className="flex items-center gap-2">
                  <Scroll className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  农历{dateInfo.lunar}
                </span>
              </div>
            </div>

            {/* 右侧信息卡片 */}
            <div className="flex items-center gap-4">
              {/* 学期进度 */}
              <div className="paper-card rounded-2xl p-5 text-center min-w-[120px]">
                <div className="text-3xl font-display mb-1" style={{ color: 'var(--accent)' }}>
                  {weekNumber}
                </div>
                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>本学期第</div>
                <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>共 20 周</div>
              </div>

              {/* 天气卡片 */}
              <div className="paper-card rounded-2xl p-5 text-center min-w-[120px]">
                <WeatherIcon className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--accent-gold)' }} />
                <div className="text-2xl font-heading font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {weather?.temp || 18}°C
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{weather?.condition || '晴'} · {weather?.city || '榆林'}</div>
              </div>
            </div>
          </div>

          {/* 今日概览 */}
          <div className="flex flex-wrap items-center gap-6 mt-6 pt-6"
            style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: 'var(--accent)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>今日 {stats?.today_courses || todayCourses.length} 节课</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: 'var(--accent-gold)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>下节课 {todayCourses[0]?.time_start || '无'}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: 'var(--accent-jade)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>{stats?.unread_notices || 0} 条未读通知</span>
            </div>
          </div>
        </div>
      </div>

      {/* 快捷功能 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {getQuickActions(stats).map((action, index) => {
          const Icon = action.icon
          return (
            <Link
              key={action.title}
              to={action.path}
              className="group paper-card rounded-2xl p-6 card-hover animate-slide-up relative overflow-hidden"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* 悬停背景效果 */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: action.lightBg }}
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center text-white",
                    `bg-gradient-to-br ${action.color}`
                  )}
                    style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <ChevronRight
                    className="w-5 h-5 transition-all duration-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1"
                    style={{ color: 'var(--text-muted)' }}
                  />
                </div>

                <h3 className="font-heading text-lg font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  {action.title}
                </h3>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{action.subtitle}</p>
              </div>

              {/* 角装饰 */}
              <div className="absolute top-3 right-3 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute top-0 right-0 w-full h-px" style={{ background: 'var(--accent)' }} />
                <div className="absolute top-0 right-0 h-full w-px" style={{ background: 'var(--accent)' }} />
              </div>
            </Link>
          )
        })}
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 今日课程 */}
        <div className="lg:col-span-2">
          <div className="paper-card rounded-3xl p-6 animate-slide-up delay-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(139, 35, 35, 0.08)' }}>
                  <Calendar className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                    今日课程
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>共 4 节课</p>
                </div>
              </div>
              <Link
                to="/schedule"
                className="flex items-center gap-1 text-sm font-medium transition-colors hover:gap-2"
                style={{ color: 'var(--accent)' }}
              >
                查看全部
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {(todayCourses.length > 0 ? todayCourses : upcomingClasses).map((cls, index) => {
                const accent = 'color_index' in cls ? courseColors[cls.color_index] : (cls as any).accent
                const name = 'course_name' in cls ? cls.course_name : (cls as any).name
                const time = 'time_start' in cls ? cls.time_start : (cls as any).time
                const endTime = 'time_end' in cls ? cls.time_end : (cls as any).endTime
                return (
                  <div
                    key={index}
                    className="group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:translate-x-1"
                    style={{
                      background: 'var(--bg-muted)',
                      borderLeft: `4px solid ${accent}`
                    }}
                  >
                    <div className="flex items-center gap-5">
                      {/* 时间 */}
                      <div className="text-center min-w-[70px]">
                        <p className="font-heading text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {time}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{endTime}</p>
                      </div>

                      {/* 分隔线 */}
                      <div className="w-px h-12 self-center" style={{ background: 'var(--border-color)' }} />

                      {/* 课程信息 */}
                      <div className="flex-1">
                        <h4 className="font-heading font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
                          {name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4" style={{ color: accent }} />
                            {cls.location}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <User className="w-4 h-4" style={{ color: accent }} />
                            {cls.teacher}
                          </span>
                        </div>
                      </div>

                      {/* 箭头 */}
                      <ChevronRight
                        className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ color: 'var(--text-muted)' }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* 右侧边栏 */}
        <div className="space-y-6">
          {/* 最新通知 */}
          <div className="paper-card rounded-3xl p-6 animate-slide-up delay-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(45, 90, 74, 0.08)' }}>
                  <Bell className="w-5 h-5" style={{ color: 'var(--accent-jade)' }} />
                </div>
                <h3 className="font-heading text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                  最新通知
                </h3>
              </div>
              <Link
                to="/notices"
                className="text-sm font-medium transition-colors"
                style={{ color: 'var(--accent)' }}
              >
                更多
              </Link>
            </div>

            <div className="space-y-3">
              {(notices.length > 0 ? notices : recentNotices).map((notice, index) => {
                const tag = 'category' in notice ? notice.category : (notice as any).tag
                const tagColors: Record<string, string> = {
                  '竞赛通知': '#8B2323',
                  '教务通知': '#4A6B8A',
                  '活动通知': '#C9A227',
                  '通知': '#76604E',
                }
                return (
                  <Link
                    key={index}
                    to="/notices"
                    className="group block p-3 rounded-xl transition-all duration-300 hover:bg-[var(--bg-muted)]"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="px-2 py-0.5 rounded text-xs font-medium text-white whitespace-nowrap"
                        style={{ background: tagColors[tag] || '#76604E' }}
                      >
                        {tag}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-sm font-medium truncate group-hover:text-[var(--accent)] transition-colors"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {notice.title}
                        </p>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                          {notice.date}
                        </p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* 学习提示卡片 */}
          <div
            className="relative overflow-hidden rounded-3xl p-6 animate-slide-up delay-400"
            style={{
              background: 'linear-gradient(135deg, var(--accent) 0%, #A80000 100%)'
            }}
          >
            {/* 装饰 */}
            <div className="absolute top-0 right-0 w-32 h-32 opacity-10"
              style={{
                background: 'radial-gradient(circle, white 0%, transparent 70%)',
                transform: 'translate(30%, -30%)'
              }}
            />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-white/80" />
                <span className="text-white/80 text-sm">学习箴言</span>
              </div>

              <p className="font-display text-xl text-white mb-4 leading-relaxed" style={{ letterSpacing: '0.1em' }}>
                "博学之，审问之，慎思之，明辨之，笃行之。"
              </p>

              <p className="text-white/60 text-sm text-right">
                —— 《礼记·中庸》
              </p>
            </div>
          </div>

          {/* 时间显示 */}
          <div className="paper-card rounded-2xl p-5 text-center animate-slide-up delay-500">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>当前时间</span>
            </div>
            <p className="font-heading text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {currentTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
