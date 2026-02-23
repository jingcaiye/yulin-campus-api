import { useState, useEffect } from 'react'
import {
  Trophy,
  Search,
  Calendar,
  Award,
  TrendingUp,
  ChevronRight,
  Sparkles,
  Flame,
  Users,
  Star,
  Medal,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Clock,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { competitionApi, userApi, Competition as ApiCompetition, UserStats } from '@/api'

interface Competition {
  id: number
  name: string
  level: '国家级' | '省级' | '校级'
  category: string
  status: '报名中' | '进行中' | '已结束'
  deadline: string
  prize: string
  description: string
  participants: number
  url?: string
}

const competitions: Competition[] = [
  {
    id: 1,
    name: '2026年大学生数学建模竞赛',
    level: '国家级',
    category: '数学类',
    status: '报名中',
    deadline: '2026-03-15',
    prize: '一等奖: ¥5000',
    description: '培养大学生创新意识和团队协作精神，提升数学建模与数据分析能力',
    participants: 128
  },
  {
    id: 2,
    name: '陕西省大学生程序设计竞赛',
    level: '省级',
    category: '计算机类',
    status: '报名中',
    deadline: '2026-03-20',
    prize: '一等奖: ¥3000',
    description: '展现编程能力，提升算法水平，与全省优秀学子同台竞技',
    participants: 256
  },
  {
    id: 3,
    name: '榆林学院创新创业大赛',
    level: '校级',
    category: '创新创业',
    status: '进行中',
    deadline: '2026-04-01',
    prize: '创业基金: ¥10000',
    description: '激发创新思维，培育优质创业项目，搭建校企对接平台',
    participants: 89
  },
  {
    id: 4,
    name: '全国大学生英语竞赛',
    level: '国家级',
    category: '语言类',
    status: '报名中',
    deadline: '2026-03-10',
    prize: '一等奖: ¥2000',
    description: '提高英语应用能力，展示语言才华，获得国家级证书',
    participants: 342
  },
  {
    id: 5,
    name: '陕西省高校机器人大赛',
    level: '省级',
    category: '科技类',
    status: '已结束',
    deadline: '2026-02-01',
    prize: '一等奖: ¥4000',
    description: '机器人设计与编程实践，培养工程实践能力和创新精神',
    participants: 156
  },
  {
    id: 6,
    name: '大学生电子商务创新赛',
    level: '省级',
    category: '商业类',
    status: '报名中',
    deadline: '2026-03-25',
    prize: '一等奖: ¥4000',
    description: '挖掘电商创新项目，培育数字经济人才',
    participants: 98
  },
]

const stats = [
  { label: '参赛总数', value: '12', icon: Trophy, accent: '#8B2323' },
  { label: '获奖数量', value: '8', icon: Award, accent: '#C9A227' },
  { label: '一等奖', value: '3', icon: Medal, accent: '#6B4A8A' },
  { label: '全校排名', value: '#15', icon: TrendingUp, accent: '#2D5A4A' },
]

const levelConfig: Record<string, { accent: string; light: string }> = {
  '国家级': { accent: '#8B2323', light: 'rgba(139, 35, 35, 0.08)' },
  '省级': { accent: '#C9A227', light: 'rgba(201, 162, 39, 0.08)' },
  '校级': { accent: '#2D5A4A', light: 'rgba(45, 90, 74, 0.08)' },
}

const statusConfig: Record<string, { accent: string; light: string }> = {
  '报名中': { accent: '#4A6B8A', light: 'rgba(74, 107, 138, 0.08)' },
  '进行中': { accent: '#2D5A4A', light: 'rgba(45, 90, 74, 0.08)' },
  '已结束': { accent: '#76604E', light: 'rgba(118, 96, 78, 0.08)' },
}

interface DeadlineWarning {
  id: number
  name: string
  deadline: string
  daysLeft: number
}

export default function Competitions() {
  const [searchTerm, setSearchTerm] = useState('')
  const [levelFilter, setLevelFilter] = useState('全部')
  const [competitionList, setCompetitionList] = useState<Competition[]>(competitions)
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [registeredIds, setRegisteredIds] = useState<Set<number>>(new Set())
  const [deadlineWarnings, setDeadlineWarnings] = useState<DeadlineWarning[]>([])
  const [dismissedWarnings, setDismissedWarnings] = useState<Set<number>>(new Set())

  // 从后端加载竞赛数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [comps, stats] = await Promise.all([
          competitionApi.getAll(),
          userApi.getStats()
        ])
        // 转换API数据格式
        const formattedComps: Competition[] = comps.map(c => ({
          id: c.id,
          name: c.name,
          level: c.level as '国家级' | '省级' | '校级',
          category: c.category,
          status: c.status as '报名中' | '进行中' | '已结束',
          deadline: c.deadline || '',
          prize: c.prize || '',
          description: c.description || '',
          participants: c.participants,
          url: c.url
        }))
        setCompetitionList(formattedComps)
        setUserStats(stats)
      } catch (err) {
        console.error('Failed to fetch competitions:', err)
        // 使用默认数据
      }
      setLoading(false)
    }
    fetchData()
  }, [levelFilter])

  // 检查已报名竞赛的截止日期
  useEffect(() => {
    const checkDeadlines = () => {
      const now = new Date()
      const warnings: DeadlineWarning[] = []

      competitionList.forEach(comp => {
        // 检查所有报名中的竞赛（不仅是已报名的）
        if (comp.status === '报名中' && comp.deadline) {
          const deadlineDate = new Date(comp.deadline)
          const timeDiff = deadlineDate.getTime() - now.getTime()
          const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24))

          // 如果距离截止日期3天以内
          if (daysLeft > 0 && daysLeft <= 3) {
            warnings.push({
              id: comp.id,
              name: comp.name,
              deadline: comp.deadline,
              daysLeft
            })
          }
        }
      })

      // 按剩余天数排序
      warnings.sort((a, b) => a.daysLeft - b.daysLeft)
      setDeadlineWarnings(warnings)
    }

    if (competitionList.length > 0) {
      checkDeadlines()
    }
  }, [competitionList])

  // 关闭单个提醒
  const dismissWarning = (id: number) => {
    setDismissedWarnings(prev => new Set([...prev, id]))
  }

  // 报名参加竞赛 - 直接跳转到报名网址
  const handleRegister = (id: number, url?: string) => {
    if (url && url.trim()) {
      // 有报名链接，直接打开
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      // 没有报名链接，提示用户
      alert('该竞赛暂无在线报名链接，请联系学院或查看官方通知获取报名方式')
    }
  }

  // 动态统计数据
  const dynamicStats = userStats ? [
    { label: '参赛总数', value: String(userStats.total_competitions), icon: Trophy, accent: '#8B2323' },
    { label: '获奖数量', value: String(userStats.awards), icon: Award, accent: '#C9A227' },
    { label: '一等奖', value: String(userStats.first_prizes), icon: Medal, accent: '#6B4A8A' },
    { label: '全校排名', value: `#${userStats.ranking}`, icon: TrendingUp, accent: '#2D5A4A' },
  ] : stats

  const filteredCompetitions = competitionList.filter(comp => {
    const matchesSearch = comp.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLevel = levelFilter === '全部' || comp.level === levelFilter
    return matchesSearch && matchesLevel
  })

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(201, 162, 39, 0.08)' }}>
            <Trophy className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
          </div>
          <div>
            <h2 className="calligraphy-title text-3xl md:text-4xl" style={{ color: 'var(--text-primary)' }}>
              竞赛项目
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              发现并参与各类竞赛活动
            </p>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {dynamicStats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="paper-card rounded-2xl p-6 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                  style={{ background: stat.accent }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <Sparkles className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              </div>

              <p className="font-display text-3xl mb-1" style={{ color: 'var(--text-primary)' }}>
                {stat.value}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* 搜索和筛选 */}
      <div className="paper-card rounded-3xl p-6 animate-slide-up delay-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
              style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索竞赛..."
              className="input-field pl-12"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {['全部', '国家级', '省级', '校级'].map((level) => (
              <button
                key={level}
                onClick={() => setLevelFilter(level)}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300",
                  levelFilter === level ? "shadow-md" : ""
                )}
                style={{
                  background: levelFilter === level ? 'var(--accent)' : 'var(--bg-muted)',
                  color: levelFilter === level ? 'white' : 'var(--text-secondary)'
                }}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 截止日期提醒横幅 */}
      {deadlineWarnings.filter(w => !dismissedWarnings.has(w.id)).length > 0 && (
        <div className="animate-slide-up">
          <div
            className="rounded-2xl p-4 border"
            style={{
              background: 'rgba(201, 162, 39, 0.08)',
              borderColor: 'rgba(201, 162, 39, 0.3)'
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--accent-gold)', color: 'white' }}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-heading font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                  报名截止提醒
                </h4>
                <div className="space-y-2">
                  {deadlineWarnings
                    .filter(w => !dismissedWarnings.has(w.id))
                    .map(warning => (
                      <div
                        key={warning.id}
                        className="flex items-center justify-between p-3 rounded-xl"
                        style={{ background: 'rgba(255, 255, 255, 0.5)' }}
                      >
                        <div className="flex items-center gap-3">
                          <Clock className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                            {warning.name}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded text-xs font-medium"
                            style={{
                              background: warning.daysLeft === 1 ? '#A80000' : 'var(--accent-gold)',
                              color: 'white'
                            }}
                          >
                            {warning.daysLeft === 1 ? '明天截止' : `还剩 ${warning.daysLeft} 天`}
                          </span>
                        </div>
                        <button
                          onClick={() => dismissWarning(warning.id)}
                          className="p-1 rounded-lg transition-colors hover:bg-[var(--bg-muted)]"
                        >
                          <X className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 竞赛列表 */}
      <div className="space-y-4">
        {filteredCompetitions.map((comp, index) => {
          const levelStyle = levelConfig[comp.level]
          const statusStyle = statusConfig[comp.status]

          return (
            <div
              key={comp.id}
              className="group paper-card rounded-2xl overflow-hidden card-hover animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex">
                {/* 左侧色条 */}
                <div className="w-2 flex-shrink-0" style={{ background: levelStyle.accent }} />

                <div className="flex-1 p-6">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1">
                      {/* 标签 */}
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <h4 className="font-heading text-lg font-semibold"
                          style={{ color: 'var(--text-primary)' }}>
                          {comp.name}
                        </h4>
                        <span
                          className="px-2.5 py-0.5 rounded text-xs font-medium text-white"
                          style={{ background: levelStyle.accent }}
                        >
                          {comp.level}
                        </span>
                        <span
                          className="px-2.5 py-0.5 rounded text-xs font-medium text-white"
                          style={{ background: statusStyle.accent }}
                        >
                          {comp.status}
                        </span>
                      </div>

                      {/* 描述 */}
                      <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                        {comp.description}
                      </p>

                      {/* 详细信息 */}
                      <div className="flex flex-wrap items-center gap-6 text-sm">
                        <span className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                          <Calendar className="w-4 h-4" style={{ color: levelStyle.accent }} />
                          截止: {comp.deadline}
                        </span>
                        <span className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                          <Award className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                          {comp.prize}
                        </span>
                        <span className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                          <Star className="w-4 h-4" />
                          {comp.category}
                        </span>
                        <span className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                          <Users className="w-4 h-4" />
                          {comp.participants} 人参与
                        </span>
                      </div>
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex items-center gap-3">
                      {comp.status !== '已结束' && (
                        <button
                          onClick={() => handleRegister(comp.id, comp.url)}
                          className="btn-primary flex items-center gap-2"
                        >
                          立即报名
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        className="p-3 rounded-xl transition-all duration-300 hover:scale-110"
                        style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}
                      >
                        <Sparkles className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {filteredCompetitions.length === 0 && (
          <div className="paper-card rounded-3xl p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--bg-muted)' }}>
              <Trophy className="w-10 h-10" style={{ color: 'var(--text-muted)' }} />
            </div>
            <p className="font-heading text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              未找到相关竞赛
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              试试调整搜索条件
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
