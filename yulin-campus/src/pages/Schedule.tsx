import { useState, useEffect } from 'react'
import {
  Calendar,
  Clock,
  MapPin,
  User,
  ChevronLeft,
  ChevronRight,
  Plus,
  Bell,
  BellOff,
  BookOpen,
  Building2,
  Scroll,
  Trash2,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { courseApi, Course } from '@/api'

const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const courseColors = [
  { name: '数据结构', accent: '#8B2323', light: 'rgba(139, 35, 35, 0.08)' },
  { name: '操作系统', accent: '#4A6B8A', light: 'rgba(74, 107, 138, 0.08)' },
  { name: '计算机网络', accent: '#2D5A4A', light: 'rgba(45, 90, 74, 0.08)' },
  { name: '离散数学', accent: '#6B4A8A', light: 'rgba(107, 74, 138, 0.08)' },
  { name: '算法设计', accent: '#C9A227', light: 'rgba(201, 162, 39, 0.08)' },
  { name: '编译原理', accent: '#A80000', light: 'rgba(168, 0, 0, 0.08)' },
  { name: '体育课', accent: '#4A8A6B', light: 'rgba(74, 138, 107, 0.08)' },
  { name: '数据库原理', accent: '#5D7B6F', light: 'rgba(93, 123, 111, 0.08)' },
  { name: '软件工程', accent: '#8A4A6B', light: 'rgba(138, 74, 107, 0.08)' },
  { name: '人工智能', accent: '#76604E', light: 'rgba(118, 96, 78, 0.08)' },
]

const scheduleData: Record<number, Array<{
  id?: number;
  time: string;
  timeRange: [number, number];
  name: string;
  location: string;
  teacher: string;
  colorIndex: number
}>> = {
  1: [
    { time: '08:00-09:40', timeRange: [8, 10], name: '数据结构', location: '教学楼A301', teacher: '张教授', colorIndex: 0 },
    { time: '10:00-11:40', timeRange: [10, 12], name: '操作系统', location: '实验楼B202', teacher: '李老师', colorIndex: 1 },
    { time: '14:00-15:40', timeRange: [14, 16], name: '计算机网络', location: '教学楼C105', teacher: '王老师', colorIndex: 2 },
  ],
  2: [
    { time: '08:00-09:40', timeRange: [8, 10], name: '离散数学', location: '教学楼B201', teacher: '刘教授', colorIndex: 3 },
    { time: '10:00-11:40', timeRange: [10, 12], name: '算法设计', location: '实验楼A101', teacher: '陈老师', colorIndex: 4 },
  ],
  3: [
    { time: '08:00-09:40', timeRange: [8, 10], name: '编译原理', location: '教学楼C301', teacher: '赵教授', colorIndex: 5 },
    { time: '14:00-15:40', timeRange: [14, 16], name: '体育课', location: '体育馆', teacher: '孙老师', colorIndex: 6 },
  ],
  4: [
    { time: '10:00-11:40', timeRange: [10, 12], name: '数据库原理', location: '实验楼B301', teacher: '周老师', colorIndex: 7 },
  ],
  5: [
    { time: '08:00-09:40', timeRange: [8, 10], name: '软件工程', location: '教学楼A401', teacher: '吴教授', colorIndex: 8 },
    { time: '14:00-15:40', timeRange: [14, 16], name: '人工智能', location: '实验楼C201', teacher: '郑老师', colorIndex: 9 },
  ],
}

const timeSlots = [
  { time: '08:00', label: '8:00' },
  { time: '09:00', label: '9:00' },
  { time: '10:00', label: '10:00' },
  { time: '11:00', label: '11:00' },
  { time: '12:00', label: '12:00' },
  { time: '14:00', label: '14:00' },
  { time: '15:00', label: '15:00' },
  { time: '16:00', label: '16:00' },
  { time: '17:00', label: '17:00' },
  { time: '18:00', label: '18:00' },
]

interface NewCourse {
  course_name: string
  teacher: string
  location: string
  day_of_week: number
  time_start: string
  time_end: string
  color_index: number
}

const initialNewCourse: NewCourse = {
  course_name: '',
  teacher: '',
  location: '',
  day_of_week: 1,
  time_start: '08:00',
  time_end: '09:40',
  color_index: 0
}

export default function Schedule() {
  const [currentWeek, setCurrentWeek] = useState(12)
  const [selectedDay, setSelectedDay] = useState(new Date().getDay() || 1)
  const [notifications, setNotifications] = useState<number[]>([0, 1, 2])
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list')
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newCourse, setNewCourse] = useState<NewCourse>(initialNewCourse)
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; courseId: number | null; courseName: string }>({
    show: false,
    courseId: null,
    courseName: ''
  })

  // 从后端加载课程数据
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await courseApi.getAll()
        setCourses(data)
        // 设置已开启通知的课程索引
        const notificationIndexes = data
          .filter(c => c.notification)
          .map((_, index) => index)
        setNotifications(notificationIndexes)
      } catch (err) {
        console.error('Failed to fetch courses:', err)
        // 使用默认数据作为后备
      }
      setLoading(false)
    }
    fetchCourses()
  }, [])

  const toggleNotification = async (courseId: number, index: number) => {
    const isEnabled = notifications.includes(index)
    try {
      await courseApi.toggleNotification(courseId, !isEnabled)
      if (isEnabled) {
        setNotifications(notifications.filter(n => n !== index))
      } else {
        setNotifications([...notifications, index])
      }
    } catch (err) {
      console.error('Failed to toggle notification:', err)
      // 本地切换
      if (isEnabled) {
        setNotifications(notifications.filter(n => n !== index))
      } else {
        setNotifications([...notifications, index])
      }
    }
  }

  // 添加课程
  const handleAddCourse = async () => {
    if (!newCourse.course_name.trim()) {
      alert('请输入课程名称')
      return
    }
    try {
      const createdCourse = await courseApi.create({
        course_name: newCourse.course_name,
        teacher: newCourse.teacher || undefined,
        location: newCourse.location || undefined,
        time_start: newCourse.time_start,
        time_end: newCourse.time_end,
        day_of_week: newCourse.day_of_week,
        color_index: newCourse.color_index
      })
      setCourses([...courses, createdCourse])
      setShowAddModal(false)
      setNewCourse(initialNewCourse)
    } catch (err) {
      console.error('Failed to create course:', err)
      alert('添加课程失败，请稍后重试')
    }
  }

  // 删除课程
  const handleDeleteCourse = async () => {
    if (!deleteConfirm.courseId) return
    try {
      await courseApi.delete(deleteConfirm.courseId)
      setCourses(courses.filter(c => c.id !== deleteConfirm.courseId))
      setDeleteConfirm({ show: false, courseId: null, courseName: '' })
    } catch (err) {
      console.error('Failed to delete course:', err)
      alert('删除课程失败，请稍后重试')
    }
  }

  // 将API数据转换为原有格式
  const apiScheduleData: Record<number, Array<{
    id: number;
    time: string;
    timeRange: [number, number];
    name: string;
    location: string;
    teacher: string;
    colorIndex: number
  }>> = {}

  courses.forEach(course => {
    const day = course.day_of_week
    if (!apiScheduleData[day]) {
      apiScheduleData[day] = []
    }
    const startHour = parseInt(course.time_start.split(':')[0])
    const endHour = course.time_end ? parseInt(course.time_end.split(':')[0]) : startHour + 2
    apiScheduleData[day].push({
      id: course.id,
      time: `${course.time_start}-${course.time_end || ''}`,
      timeRange: [startHour, endHour],
      name: course.course_name,
      location: course.location || '未指定',
      teacher: course.teacher || '未指定',
      colorIndex: course.color_index
    })
  })

  // 如果API数据为空，使用默认数据
  const finalScheduleData = courses.length > 0 ? apiScheduleData : scheduleData

  const currentSchedule = finalScheduleData[selectedDay] || []
  const todayCourses = Object.values(finalScheduleData).flat()

  const getWeekProgress = () => {
    return Math.round((selectedDay / 7) * 100)
  }

  const formatWeekRange = () => {
    const start = new Date()
    start.setDate(start.getDate() - start.getDay() + 1 + (currentWeek - 12) * 7)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    return `${start.getMonth() + 1}.${start.getDate()} - ${end.getMonth() + 1}.${end.getDate()}`
  }

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(139, 35, 35, 0.08)' }}>
            <Scroll className="w-5 h-5" style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <h2 className="calligraphy-title text-3xl md:text-4xl" style={{ color: 'var(--text-primary)' }}>
              课表管理
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              第 {currentWeek} 周 · {formatWeekRange()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 主内容区 */}
        <div className="lg:col-span-3">
          <div className="paper-card rounded-3xl p-6 animate-slide-up">
            {/* 周次选择器 */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentWeek(Math.max(1, currentWeek - 1))}
                  className="p-3 rounded-xl transition-all duration-300 hover:scale-105"
                  style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="text-center min-w-[100px]">
                  <h3 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                    第 {currentWeek} 周
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{formatWeekRange()}</p>
                </div>

                <button
                  onClick={() => setCurrentWeek(Math.min(20, currentWeek + 1))}
                  className="p-3 rounded-xl transition-all duration-300 hover:scale-105"
                  style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* 视图切换 */}
                <div className="flex p-1 rounded-xl" style={{ background: 'var(--bg-muted)' }}>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300"
                    )}
                    style={{
                      background: viewMode === 'list' ? 'var(--accent)' : 'transparent',
                      color: viewMode === 'list' ? 'white' : 'var(--text-muted)'
                    }}
                  >
                    列表
                  </button>
                  <button
                    onClick={() => setViewMode('timeline')}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300"
                    )}
                    style={{
                      background: viewMode === 'timeline' ? 'var(--accent)' : 'transparent',
                      color: viewMode === 'timeline' ? 'white' : 'var(--text-muted)'
                    }}
                  >
                    时间轴
                  </button>
                </div>

                <button
                  onClick={() => setShowAddModal(true)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">添加课程</span>
                </button>
              </div>
            </div>

            {/* 星期选择器 */}
            <div className="grid grid-cols-7 gap-2 mb-6">
              {weekDays.map((day, index) => {
                const isToday = index + 1 === new Date().getDay()
                const hasClass = scheduleData[index + 1]?.length > 0
                const isSelected = selectedDay === index + 1

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(index + 1)}
                    className={cn(
                      "relative py-4 rounded-xl text-center transition-all duration-300",
                      isSelected ? "shadow-md" : "hover:scale-102 hover:-translate-y-0.5"
                    )}
                    style={{
                      background: isSelected ? 'var(--accent)' : 'var(--bg-muted)',
                      color: isSelected ? 'white' : 'var(--text-secondary)'
                    }}
                  >
                    <span className="font-heading font-medium block" style={{ letterSpacing: '0.1em' }}>
                      {day}
                    </span>

                    {/* 今日指示器 */}
                    {isToday && (
                      <span className={cn(
                        "absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse-gentle",
                        isSelected ? "bg-white" : "bg-[var(--accent)]"
                      )} />
                    )}

                    {/* 有课指示器 */}
                    {hasClass && (
                      <div className={cn(
                        "absolute bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full",
                        isSelected ? "bg-white" : "bg-[var(--accent-gold)]"
                      )} />
                    )}
                  </button>
                )
              })}
            </div>

            {/* 周进度条 */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-1.5 flex-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-muted)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${getWeekProgress()}%`,
                    background: 'linear-gradient(90deg, var(--accent), var(--accent-gold))'
                  }}
                />
              </div>
              <span className="text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                本周进度 {getWeekProgress()}%
              </span>
            </div>
          </div>
        </div>

        {/* 侧边栏 */}
        <div className="space-y-6">
          {/* 本周统计 */}
          <div className="paper-card rounded-3xl p-6 animate-slide-up delay-100">
            <h3 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2"
              style={{ color: 'var(--text-primary)' }}>
              <Calendar className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              本周统计
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <BookOpen className="w-4 h-4" />
                  总课程
                </span>
                <span className="font-heading text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {todayCourses.length}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <Clock className="w-4 h-4" />
                  总课时
                </span>
                <span className="font-heading text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {todayCourses.length * 2}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <Building2 className="w-4 h-4" />
                  不同教室
                </span>
                <span className="font-heading text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {new Set(todayCourses.map(c => c.location)).size}
                </span>
              </div>
            </div>
          </div>

          {/* 提醒设置 */}
          <div className="paper-card rounded-3xl p-6 animate-slide-up delay-200">
            <h3 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2"
              style={{ color: 'var(--text-primary)' }}>
              <Bell className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              课程提醒
            </h3>

            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
              已为 {notifications.length} 门课程设置提醒
            </p>

            <button
              className="w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-300"
              style={{
                background: 'var(--bg-muted)',
                color: 'var(--text-secondary)'
              }}
            >
              管理提醒设置
            </button>
          </div>
        </div>
      </div>

      {/* 课程列表 */}
      <div className="animate-slide-up delay-300">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {weekDays[selectedDay - 1]}课程
            <span className="ml-3 text-base font-normal" style={{ color: 'var(--text-muted)' }}>
              共 {currentSchedule.length} 节课
            </span>
          </h3>
        </div>

        {viewMode === 'list' ? (
          <div className="grid gap-4">
            {currentSchedule.length === 0 ? (
              <div className="paper-card rounded-3xl p-12 text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                  style={{ background: 'var(--bg-muted)' }}>
                  <Calendar className="w-10 h-10" style={{ color: 'var(--text-muted)' }} />
                </div>
                <p className="font-heading text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                  今日无课程
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  好好享受你的空闲时间吧！
                </p>
              </div>
            ) : (
              currentSchedule.map((cls, index) => {
                const colors = courseColors[cls.colorIndex]
                return (
                  <div
                    key={index}
                    className="group paper-card rounded-2xl overflow-hidden card-hover animate-scale-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {/* 左侧色条 */}
                    <div className="flex">
                      <div
                        className="w-2 flex-shrink-0"
                        style={{ background: colors.accent }}
                      />

                      <div className="flex-1 p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            {/* 标签和时间 */}
                            <div className="flex items-center gap-3 mb-3">
                              <span
                                className="px-3 py-1 rounded text-xs font-medium text-white"
                                style={{ background: colors.accent }}
                              >
                                第 {index + 1} 节
                              </span>
                              <span className="flex items-center gap-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                                <Clock className="w-4 h-4" />
                                {cls.time}
                              </span>
                            </div>

                            {/* 课程名称 */}
                            <h4 className="font-heading text-xl font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                              {cls.name}
                            </h4>

                            {/* 详细信息 */}
                            <div className="flex flex-wrap gap-4">
                              <span className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                <MapPin className="w-4 h-4" style={{ color: colors.accent }} />
                                {cls.location}
                              </span>
                              <span className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                <User className="w-4 h-4" style={{ color: colors.accent }} />
                                {cls.teacher}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* 提醒按钮 */}
                            <button
                              onClick={() => toggleNotification(cls.id || 0, index)}
                              className={cn(
                                "p-3 rounded-xl transition-all duration-300 hover:scale-110"
                              )}
                              style={{
                                background: notifications.includes(index) ? colors.accent : 'var(--bg-muted)',
                                color: notifications.includes(index) ? 'white' : 'var(--text-muted)'
                              }}
                            >
                              {notifications.includes(index) ? (
                                <Bell className="w-5 h-5" />
                              ) : (
                                <BellOff className="w-5 h-5" />
                              )}
                            </button>

                            {/* 删除按钮 */}
                            <button
                              onClick={() => setDeleteConfirm({
                                show: true,
                                courseId: cls.id || 0,
                                courseName: cls.name
                              })}
                              className="p-3 rounded-xl transition-all duration-300 hover:scale-110"
                              style={{
                                background: 'var(--bg-muted)',
                                color: 'var(--text-muted)'
                              }}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        ) : (
          /* 时间轴视图 */
          <div className="paper-card rounded-3xl p-6 overflow-x-auto">
            <div className="min-w-[800px]">
              <div className="grid grid-cols-[80px_repeat(7,1fr)] gap-2 mb-4">
                <div />
                {weekDays.map(day => (
                  <div key={day} className="text-center py-2 font-heading font-medium"
                    style={{ color: 'var(--text-secondary)', letterSpacing: '0.1em' }}>
                    {day}
                  </div>
                ))}
              </div>

              {timeSlots.map((slot, slotIndex) => (
                <div key={slot.time} className="grid grid-cols-[80px_repeat(7,1fr)] gap-2">
                  <div className="py-4 text-sm text-right pr-4" style={{ color: 'var(--text-muted)' }}>
                    {slot.label}
                  </div>
                  {weekDays.map((_, dayIndex) => {
                    const course = scheduleData[dayIndex + 1]?.find(
                      c => {
                        const hour = parseInt(slot.time.split(':')[0])
                        return hour >= c.timeRange[0] && hour < c.timeRange[1]
                      }
                    )
                    if (course) {
                      const isFirst = parseInt(slot.time.split(':')[0]) === course.timeRange[0]
                      if (isFirst) {
                        const colors = courseColors[course.colorIndex]
                        return (
                          <div
                            key={dayIndex}
                            className="rounded-xl p-3 text-white"
                            style={{
                              background: colors.accent,
                              gridRow: `span ${course.timeRange[1] - course.timeRange[0]}`
                            }}
                          >
                            <p className="font-semibold text-sm">{course.name}</p>
                            <p className="text-xs opacity-80">{course.location}</p>
                          </div>
                        )
                      }
                      return <div key={dayIndex} />
                    }
                    return (
                      <div
                        key={dayIndex}
                        className="py-4 rounded-lg transition-colors hover:bg-[var(--bg-muted)]"
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 添加课程模态框 */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 0, 0, 0.6)' }}
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-[var(--bg-surface)] rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 模态框头部 */}
            <div className="p-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                  添加新课程
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 rounded-xl transition-colors hover:bg-[var(--bg-muted)]"
                >
                  <X className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>
            </div>

            {/* 模态框内容 */}
            <div className="p-6 space-y-4">
              {/* 课程名称 */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  课程名称 *
                </label>
                <input
                  type="text"
                  value={newCourse.course_name}
                  onChange={(e) => setNewCourse({ ...newCourse, course_name: e.target.value })}
                  className="input-field w-full"
                  placeholder="例如：数据结构"
                />
              </div>

              {/* 教师 */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  授课教师
                </label>
                <input
                  type="text"
                  value={newCourse.teacher}
                  onChange={(e) => setNewCourse({ ...newCourse, teacher: e.target.value })}
                  className="input-field w-full"
                  placeholder="例如：张教授"
                />
              </div>

              {/* 教室 */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  上课地点
                </label>
                <input
                  type="text"
                  value={newCourse.location}
                  onChange={(e) => setNewCourse({ ...newCourse, location: e.target.value })}
                  className="input-field w-full"
                  placeholder="例如：教学楼A301"
                />
              </div>

              {/* 星期几 */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  上课时间
                </label>
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day, index) => (
                    <button
                      key={day}
                      onClick={() => setNewCourse({ ...newCourse, day_of_week: index + 1 })}
                      className={cn(
                        "py-2 rounded-lg text-sm font-medium transition-all"
                      )}
                      style={{
                        background: newCourse.day_of_week === index + 1 ? 'var(--accent)' : 'var(--bg-muted)',
                        color: newCourse.day_of_week === index + 1 ? 'white' : 'var(--text-secondary)'
                      }}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {/* 时间段 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                    开始时间
                  </label>
                  <select
                    value={newCourse.time_start}
                    onChange={(e) => setNewCourse({ ...newCourse, time_start: e.target.value })}
                    className="input-field w-full"
                  >
                    <option value="08:00">08:00</option>
                    <option value="10:00">10:00</option>
                    <option value="14:00">14:00</option>
                    <option value="16:00">16:00</option>
                    <option value="19:00">19:00</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                    结束时间
                  </label>
                  <select
                    value={newCourse.time_end}
                    onChange={(e) => setNewCourse({ ...newCourse, time_end: e.target.value })}
                    className="input-field w-full"
                  >
                    <option value="09:40">09:40</option>
                    <option value="11:40">11:40</option>
                    <option value="15:40">15:40</option>
                    <option value="17:40">17:40</option>
                    <option value="20:40">20:40</option>
                  </select>
                </div>
              </div>

              {/* 颜色选择 */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  显示颜色
                </label>
                <div className="flex flex-wrap gap-2">
                  {courseColors.map((color, index) => (
                    <button
                      key={index}
                      onClick={() => setNewCourse({ ...newCourse, color_index: index })}
                      className={cn(
                        "w-8 h-8 rounded-lg transition-all",
                        newCourse.color_index === index && "ring-2 ring-offset-2 ring-[var(--accent)]"
                      )}
                      style={{ background: color.accent }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 模态框底部 */}
            <div className="p-6 border-t flex gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 rounded-xl font-medium transition-all"
                style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
              >
                取消
              </button>
              <button
                onClick={handleAddCourse}
                className="flex-1 btn-primary"
              >
                添加课程
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认对话框 */}
      {deleteConfirm.show && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 0, 0, 0.6)' }}
          onClick={() => setDeleteConfirm({ show: false, courseId: null, courseName: '' })}
        >
          <div
            className="bg-[var(--bg-surface)] rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <div
                className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(168, 0, 0, 0.1)' }}
              >
                <Trash2 className="w-8 h-8" style={{ color: '#A80000' }} />
              </div>
              <h3 className="font-heading text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                确认删除课程
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                确定要删除「{deleteConfirm.courseName}」吗？此操作不可恢复。
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm({ show: false, courseId: null, courseName: '' })}
                className="flex-1 py-3 rounded-xl font-medium transition-all"
                style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
              >
                取消
              </button>
              <button
                onClick={handleDeleteCourse}
                className="flex-1 py-3 rounded-xl font-medium text-white transition-all"
                style={{ background: '#A80000' }}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
