import { useState, createContext, useContext, type ReactNode, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Calendar,
  Map,
  Bell,
  Search,
  Menu,
  X,
  Moon,
  Sun,
  Home,
  Trophy,
  Settings,
  LogOut,
  ChevronDown,
  User,
  Sparkles,
  Layers,
  GraduationCap
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ThemeContextType {
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({ theme: 'light', toggleTheme: () => { } })

export const useTheme = () => useContext(ThemeContext)

const navItems = [
  { id: 'dashboard', label: '首页', icon: Home, path: '/dashboard' },
  { id: 'schedule', label: '课表管理', icon: Calendar, path: '/schedule' },
  { id: 'competitions', label: '竞赛项目', icon: Trophy, path: '/competitions' },
  { id: 'notices', label: '通知公告', icon: Bell, path: '/notices' },
  { id: 'map', label: '校园地图', icon: Map, path: '/map' },
]

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [searchFocused, setSearchFocused] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.setAttribute('data-theme', savedTheme)
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark')
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  const currentPage = navItems.find(item => item.path === location.pathname) || navItems[0]

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
        {/* 背景纹理 */}
        <div className="fixed inset-0 pattern-dots opacity-20 pointer-events-none z-0" />

        {/* 侧边栏 */}
        <aside
          className={cn(
            "fixed left-0 top-0 h-full z-50 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            sidebarOpen ? "w-72" : "w-20",
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
          style={{ background: 'var(--bg-surface)' }}
        >
          <div className="h-full flex flex-col border-r" style={{ borderColor: 'var(--border-color)' }}>
            {/* Logo 区域 */}
            <div
              className={cn(
                "p-6 border-b flex items-center gap-4",
                sidebarOpen ? "justify-start" : "justify-center"
              )}
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {/* 印章风格 Logo */}
              <div className="relative flex-shrink-0">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center relative overflow-hidden"
                  style={{
                    background: 'var(--accent)',
                    boxShadow: '2px 2px 0 rgba(139, 35, 35, 0.15)'
                  }}
                >
                  {/* 印章内框 */}
                  <div className="absolute inset-1 border border-white/20 rounded-sm" />
                  <span className="text-white text-2xl font-display">榆</span>
                  {/* 纹理 */}
                  <div className="absolute inset-0 opacity-10"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23n)'/%3E%3C/svg%3E")`,
                      mixBlendMode: 'overlay'
                    }}
                  />
                </div>
              </div>

              {sidebarOpen && (
                <div className="animate-fade-in">
                  <h1 className="font-display text-xl" style={{ color: 'var(--text-primary)', letterSpacing: '0.1em' }}>
                    榆林学院
                  </h1>
                  <p className="text-xs" style={{ color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
                    智慧校园助手
                  </p>
                </div>
              )}
            </div>

            {/* 导航菜单 */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto scrollbar-thin">
              {navItems.map((item, index) => {
                const isActive = location.pathname === item.path
                const Icon = item.icon
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "group flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 animate-slide-up relative overflow-hidden",
                      isActive
                        ? ""
                        : "hover:translate-x-1"
                    )}
                    style={{
                      animationDelay: `${index * 50}ms`,
                      background: isActive ? 'var(--accent)' : 'transparent',
                      color: isActive ? 'white' : 'var(--text-secondary)'
                    }}
                  >
                    {/* 悬停背景 */}
                    {!isActive && (
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                        style={{ background: 'var(--bg-muted)' }}
                      />
                    )}

                    <Icon
                      className={cn(
                        "w-5 h-5 flex-shrink-0 transition-transform duration-300 relative z-10",
                        !isActive && "group-hover:scale-110"
                      )}
                      style={{ color: isActive ? 'white' : 'var(--text-muted)' }}
                    />

                    {sidebarOpen && (
                      <span className={cn(
                        "font-medium whitespace-nowrap relative z-10",
                        isActive && "text-white"
                      )}
                        style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.05em' }}
                      >
                        {item.label}
                      </span>
                    )}

                    {/* 激活指示器 */}
                    {isActive && sidebarOpen && (
                      <div className="ml-auto flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/60 animate-pulse-gentle" />
                      </div>
                    )}

                    {/* 左侧装饰条 */}
                    {isActive && (
                      <div
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r"
                        style={{ background: 'white' }}
                      />
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* 底部操作区 */}
            <div className="p-4 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
              {/* 主题切换 */}
              <button
                onClick={toggleTheme}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
                  "hover:bg-[var(--bg-muted)]"
                )}
                style={{ color: 'var(--text-secondary)' }}
              >
                <div className="relative w-5 h-5">
                  <Moon className={cn(
                    "absolute inset-0 w-5 h-5 transition-all duration-500",
                    theme === 'light' ? 'opacity-100 rotate-0' : 'opacity-0 rotate-90'
                  )} />
                  <Sun className={cn(
                    "absolute inset-0 w-5 h-5 transition-all duration-500",
                    theme === 'dark' ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-90'
                  )} />
                </div>
                {sidebarOpen && (
                  <span className="font-medium animate-fade-in" style={{ fontFamily: 'var(--font-heading)' }}>
                    {theme === 'light' ? '夜读模式' : '日间模式'}
                  </span>
                )}
              </button>

              {/* 设置 */}
              <Link
                to="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
                  "hover:bg-[var(--bg-muted)]",
                  location.pathname === '/settings' && "bg-[var(--bg-muted)]"
                )}
                style={{ color: location.pathname === '/settings' ? 'var(--accent)' : 'var(--text-secondary)' }}
              >
                <Settings className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && (
                  <span className="font-medium animate-fade-in" style={{ fontFamily: 'var(--font-heading)' }}>
                    设置
                  </span>
                )}
              </Link>
            </div>
          </div>
        </aside>

        {/* 移动端遮罩 */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* 主内容区 */}
        <div className={cn(
          "transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          sidebarOpen ? "lg:ml-72" : "lg:ml-20"
        )}>
          {/* 顶部导航栏 */}
          <header
            className="sticky top-0 z-30 backdrop-blur-xl border-b"
            style={{
              background: 'rgba(250, 246, 240, 0.85)',
              borderColor: 'var(--border-color)'
            }}
          >
            {/* 顶部装饰线 */}
            <div className="h-0.5 opacity-30"
              style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-gold), var(--accent))' }}
            />

            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* 移动端菜单按钮 */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2 rounded-xl transition-colors hover:bg-[var(--bg-muted)]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>

                {/* 侧边栏折叠按钮 */}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="hidden lg:flex p-2 rounded-xl transition-all duration-300 hover:bg-[var(--bg-muted)] hover:scale-105"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Layers className="w-5 h-5" />
                </button>

                {/* 搜索框 */}
                <div className="relative hidden md:block">
                  <Search
                    className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-300",
                      searchFocused ? "text-[var(--accent)]" : ""
                    )}
                    style={{ color: searchFocused ? '' : 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    placeholder="搜索课程、通知..."
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setSearchFocused(false)}
                    className="w-72 pl-12 pr-4 py-3 rounded-xl border transition-all duration-300"
                    style={{
                      background: 'var(--bg-surface)',
                      borderColor: searchFocused ? 'var(--accent)' : 'var(--border-color)',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-body)'
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* 通知按钮 */}
                <button
                  className="relative p-3 rounded-xl transition-all duration-300 hover:scale-105"
                  style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                >
                  <Bell className="w-5 h-5" />
                  <span
                    className="absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse-gentle"
                    style={{ background: 'var(--accent)' }}
                  />
                </button>

                {/* 用户菜单 */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-3 p-2 pr-3 rounded-xl transition-all duration-300 hover:scale-105"
                    style={{ background: 'var(--bg-surface)' }}
                  >
                    {/* 用户头像 - 印章风格 */}
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center relative"
                      style={{
                        background: 'var(--accent)',
                        boxShadow: '1px 1px 0 rgba(139, 35, 35, 0.15)'
                      }}
                    >
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <span
                      className="font-medium hidden sm:block"
                      style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}
                    >
                      学生用户
                    </span>
                    <ChevronDown className={cn(
                      "w-4 h-4 transition-transform duration-300 hidden sm:block",
                      userMenuOpen && "rotate-180"
                    )} style={{ color: 'var(--text-muted)' }} />
                  </button>

                  {/* 下拉菜单 */}
                  {userMenuOpen && (
                    <div
                      className="absolute right-0 top-full mt-2 w-48 rounded-xl shadow-lg border overflow-hidden animate-slide-down"
                      style={{
                        background: 'var(--bg-surface)',
                        borderColor: 'var(--border-color)',
                        boxShadow: 'var(--shadow-medium)'
                      }}
                    >
                      <div className="p-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                        <p className="font-medium" style={{ color: 'var(--text-primary)' }}>学生用户</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>admin@yulinu.edu.cn</p>
                      </div>

                      <button
                        className="w-full flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-muted)]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <User className="w-4 h-4" />
                        <span>个人中心</span>
                      </button>

                      <Link
                        to="/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-muted)]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Settings className="w-4 h-4" />
                        <span>设置</span>
                      </Link>

                      <div className="border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        <button
                          onClick={() => navigate('/login')}
                          className="w-full flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-muted)]"
                          style={{ color: '#A80000' }}
                        >
                          <LogOut className="w-4 h-4" />
                          <span>退出登录</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* 页面内容 */}
          <main className="p-6 relative z-10">
            {children}
          </main>

          {/* 页脚 */}
          <footer className="px-6 py-8 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded flex items-center justify-center"
                  style={{ background: 'var(--accent)' }}
                >
                  <span className="text-white text-xs font-display">榆</span>
                </div>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  © 2026 榆林学院智慧校园助手
                </span>
              </div>

              <div className="flex items-center gap-6 text-sm" style={{ color: 'var(--text-muted)' }}>
                <a href="#" className="hover:text-[var(--accent)] transition-colors">使用帮助</a>
                <a href="#" className="hover:text-[var(--accent)] transition-colors">反馈建议</a>
                <a href="#" className="hover:text-[var(--accent)] transition-colors">关于我们</a>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </ThemeContext.Provider>
  )
}

export { Layout }
