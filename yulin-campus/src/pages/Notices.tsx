import { useState, useEffect } from 'react'
import { Bell, Search, Calendar, ChevronRight, Pin, FileText, Sparkles, Scroll, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { noticeApi, Notice as ApiNotice } from '@/api'

interface Notice {
  id: number
  title: string
  category: string
  date: string
  isRead: boolean
  isPinned: boolean
  content: string
}

const notices: Notice[] = [
  {
    id: 1,
    title: '关于举办2026年大学生数学建模竞赛的通知',
    category: '竞赛通知',
    date: '2026-02-22',
    isRead: false,
    isPinned: true,
    content: '为培养大学生创新意识和团队协作精神，提高学生综合素质，现举办2026年大学生数学建模竞赛。本次竞赛旨在激发学生对数学建模的兴趣，提升解决实际问题的能力，欢迎广大同学积极报名参加。'
  },
  {
    id: 2,
    title: '图书馆开放时间调整通知',
    category: '通知',
    date: '2026-02-21',
    isRead: false,
    isPinned: false,
    content: '为更好地服务师生，图书馆现调整开放时间如下：周一至周五开放时间为8:00-22:00，周六周日开放时间为9:00-21:00。请各位读者相互转告。'
  },
  {
    id: 3,
    title: '期末考试成绩查询通知',
    category: '教务通知',
    date: '2026-02-20',
    isRead: true,
    isPinned: false,
    content: '2025-2026学年第一学期期末考试成绩现已公布，请同学们登录教务系统查询。如对成绩有异议，请于公布之日起一周内提出复查申请。'
  },
  {
    id: 4,
    title: '关于举办职业生涯规划讲座的通知',
    category: '活动通知',
    date: '2026-02-19',
    isRead: true,
    isPinned: false,
    content: '为帮助同学们更好地规划职业生涯，学校将举办专题讲座，邀请知名企业HR和优秀校友分享职场经验，欢迎同学们踊跃参加。'
  },
  {
    id: 5,
    title: '校园网络升级维护通知',
    category: '通知',
    date: '2026-02-18',
    isRead: true,
    isPinned: false,
    content: '为提升校园网络服务质量，计划于本周六进行网络升级维护。维护期间可能会出现短暂网络中断，请提前做好准备。'
  },
  {
    id: 6,
    title: '关于开展2026年春季运动会的通知',
    category: '活动通知',
    date: '2026-02-17',
    isRead: false,
    isPinned: false,
    content: '为增强学生体质，丰富校园文化生活，现举办2026年春季运动会。运动会将于3月下旬举行，项目包括田赛、竞赛及趣味项目，欢迎同学们积极报名。'
  },
  {
    id: 7,
    title: '关于2026年暑假社会实践报名的通知',
    category: '活动通知',
    date: '2026-02-16',
    isRead: false,
    isPinned: false,
    content: '2026年暑假社会实践项目现已开放报名，今年共有50余个实践项目供选择，包括支教、社区服务、企业实习等多种形式。'
  },
]

const categories = ['全部', '竞赛通知', '教务通知', '活动通知', '通知']

const categoryConfig: Record<string, { accent: string; light: string }> = {
  '竞赛通知': { accent: '#8B2323', light: 'rgba(139, 35, 35, 0.08)' },
  '教务通知': { accent: '#4A6B8A', light: 'rgba(74, 107, 138, 0.08)' },
  '活动通知': { accent: '#C9A227', light: 'rgba(201, 162, 39, 0.08)' },
  '通知': { accent: '#76604E', light: 'rgba(118, 96, 78, 0.08)' },
}

export default function Notices() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [noticeList, setNoticeList] = useState<Notice[]>(notices)
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null)
  const [loading, setLoading] = useState(true)
  const [showFullModal, setShowFullModal] = useState(false)

  // 从后端加载通知数据
  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const data = await noticeApi.getAll(selectedCategory !== '全部' ? selectedCategory : undefined)
        const formattedNotices: Notice[] = data.map(n => ({
          id: n.id,
          title: n.title,
          category: n.category,
          date: n.date,
          isRead: n.is_read,
          isPinned: n.is_pinned,
          content: n.content || ''
        }))
        setNoticeList(formattedNotices)
        if (formattedNotices.length > 0 && !selectedNotice) {
          setSelectedNotice(formattedNotices[0])
        }
      } catch (err) {
        console.error('Failed to fetch notices:', err)
        // 使用默认数据
        if (!selectedNotice) {
          setSelectedNotice(notices[0])
        }
      }
      setLoading(false)
    }
    fetchNotices()
  }, [selectedCategory])

  // 标记已读
  const handleSelectNotice = async (notice: Notice) => {
    setSelectedNotice(notice)
    if (!notice.isRead) {
      try {
        await noticeApi.markAsRead(notice.id)
        setNoticeList(prev => prev.map(n =>
          n.id === notice.id ? { ...n, isRead: true } : n
        ))
      } catch (err) {
        console.error('Failed to mark as read:', err)
      }
    }
  }

  // 全部标记为已读
  const handleMarkAllAsRead = async () => {
    try {
      await noticeApi.markAllAsRead()
      setNoticeList(prev => prev.map(n => ({ ...n, isRead: true })))
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }

  const filteredNotices = noticeList.filter(notice => {
    const matchesSearch = notice.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === '全部' || notice.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const unreadCount = noticeList.filter(n => !n.isRead).length

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div className="animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(45, 90, 74, 0.08)' }}>
              <Scroll className="w-5 h-5" style={{ color: 'var(--accent-jade)' }} />
            </div>
            <div>
              <h2 className="calligraphy-title text-3xl md:text-4xl" style={{ color: 'var(--text-primary)' }}>
                通知公告
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                共 {unreadCount} 条未读消息
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:scale-105"
              style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
            >
              <Check className="w-4 h-4" />
              全部已读
            </button>
          )}
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="paper-card rounded-3xl p-6 animate-slide-up">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
              style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索通知..."
              className="input-field pl-12"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300",
                  selectedCategory === cat ? "shadow-md" : ""
                )}
                style={{
                  background: selectedCategory === cat ? 'var(--accent)' : 'var(--bg-muted)',
                  color: selectedCategory === cat ? 'white' : 'var(--text-secondary)'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 通知列表 */}
        <div className="lg:col-span-2 space-y-4">
          {filteredNotices.map((notice, index) => {
            const categoryStyle = categoryConfig[notice.category] || categoryConfig['通知']
            const isSelected = selectedNotice?.id === notice.id

            return (
              <div
                key={notice.id}
                onClick={() => handleSelectNotice(notice)}
                className={cn(
                  "group paper-card rounded-2xl overflow-hidden cursor-pointer card-hover animate-scale-in",
                  isSelected && "ring-2 ring-[var(--accent)]"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex">
                  {/* 左侧色条 */}
                  <div
                    className="w-1.5 flex-shrink-0"
                    style={{ background: categoryStyle.accent }}
                  />

                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        {/* 标题行 */}
                        <div className="flex items-center gap-2 mb-2">
                          {notice.isPinned && (
                            <Pin className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-gold)' }} />
                          )}
                          <h4
                            className="font-heading font-semibold truncate group-hover:text-[var(--accent)] transition-colors"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {notice.title}
                          </h4>
                          {!notice.isRead && (
                            <span className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse-gentle"
                              style={{ background: 'var(--accent)' }}
                            />
                          )}
                        </div>

                        {/* 内容预览 */}
                        <p className="text-sm line-clamp-2 mb-3" style={{ color: 'var(--text-muted)' }}>
                          {notice.content}
                        </p>

                        {/* 底部信息 */}
                        <div className="flex items-center gap-4">
                          <span
                            className="px-2.5 py-0.5 rounded text-xs font-medium text-white"
                            style={{ background: categoryStyle.accent }}
                          >
                            {notice.category}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                            <Calendar className="w-4 h-4" />
                            {notice.date}
                          </span>
                        </div>
                      </div>

                      <ChevronRight
                        className="w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                        style={{ color: 'var(--text-muted)' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {filteredNotices.length === 0 && (
            <div className="paper-card rounded-3xl p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--bg-muted)' }}>
                <FileText className="w-10 h-10" style={{ color: 'var(--text-muted)' }} />
              </div>
              <p className="font-heading text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                未找到相关通知
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                试试调整搜索条件
              </p>
            </div>
          )}
        </div>

        {/* 详情面板 */}
        <div className="lg:col-span-1">
          <div className="paper-card rounded-3xl p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <h3 className="font-heading text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                通知详情
              </h3>
            </div>

            {selectedNotice ? (
              <div className="animate-fade-in space-y-4">
                {/* 分类和日期 */}
                <div className="flex items-center gap-3">
                  <span
                    className="px-3 py-1 rounded text-xs font-medium text-white"
                    style={{ background: (categoryConfig[selectedNotice.category] || categoryConfig['通知']).accent }}
                  >
                    {selectedNotice.category}
                  </span>
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    {selectedNotice.date}
                  </span>
                </div>

                {/* 标题 */}
                <h4 className="font-heading text-xl font-semibold leading-relaxed"
                  style={{ color: 'var(--text-primary)' }}>
                  {selectedNotice.title}
                </h4>

                {/* 分割线 */}
                <div className="divider-traditional" />

                {/* 内容 */}
                <div
                  className="text-sm leading-loose"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {selectedNotice.content}
                </div>

                {/* 操作按钮 */}
                <button
                  onClick={() => setShowFullModal(true)}
                  className="btn-primary w-full mt-6"
                >
                  查看完整内容
                </button>
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
                <p className="font-heading text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
                  选择一条通知
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  点击左侧列表查看详情
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 全屏模态框 */}
      {showFullModal && selectedNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 0, 0, 0.6)' }}
          onClick={() => setShowFullModal(false)}
        >
          <div
            className="bg-[var(--bg-surface)] rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 模态框头部 */}
            <div className="p-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className="px-3 py-1 rounded text-xs font-medium text-white"
                      style={{ background: (categoryConfig[selectedNotice.category] || categoryConfig['通知']).accent }}
                    >
                      {selectedNotice.category}
                    </span>
                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      {selectedNotice.date}
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {selectedNotice.title}
                  </h3>
                </div>
                <button
                  onClick={() => setShowFullModal(false)}
                  className="p-2 rounded-xl transition-colors hover:bg-[var(--bg-muted)]"
                >
                  <X className="w-6 h-6" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>
            </div>

            {/* 模态框内容 */}
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
              <div
                className="text-base leading-loose whitespace-pre-wrap"
                style={{ color: 'var(--text-secondary)' }}
              >
                {selectedNotice.content}
              </div>
            </div>

            {/* 模态框底部 */}
            <div className="p-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                onClick={() => setShowFullModal(false)}
                className="btn-primary w-full"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
