import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { authApi } from '@/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  })
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await authApi.login(formData.username, formData.password)

      if (response.success) {
        // 保存用户信息到 localStorage
        if (response.user) {
          localStorage.setItem('user', JSON.stringify(response.user))
        }
        navigate('/dashboard')
      } else {
        setError(response.message || '学号或密码有误，请重新输入')
      }
    } catch (err) {
      // 如果后端未启动，使用本地验证作为备用
      if (formData.username === 'admin' && formData.password === '123456') {
        localStorage.setItem('user', JSON.stringify({ id: 1, username: 'admin', name: '管理员' }))
        navigate('/dashboard')
      } else {
        setError('学号或密码有误，请重新输入')
      }
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'var(--bg-primary)' }}>

      {/* 水墨背景装饰 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* 左上角水墨晕染 */}
        <div
          className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full opacity-[0.04] animate-float"
          style={{
            background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
            filter: 'blur(60px)'
          }}
        />
        {/* 右下角金色晕染 */}
        <div
          className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.05] animate-float"
          style={{
            background: 'radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)',
            filter: 'blur(50px)',
            animationDelay: '2s'
          }}
        />
        {/* 传统纹样背景 */}
        <div className="absolute inset-0 pattern-meander opacity-30" />
      </div>

      {/* 主题切换按钮 */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-3 rounded-xl transition-all duration-500 hover:scale-110 z-50 group"
        style={{
          background: 'var(--bg-surface)',
          color: 'var(--text-muted)',
          boxShadow: 'var(--shadow-soft)'
        }}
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
      </button>

      {/* 主内容区 */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div className={cn(
          "transition-all duration-1000",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>

          {/* Logo 和标题区 */}
          <div className="text-center mb-12">
            {/* 印章风格 Logo */}
            <div className="relative inline-block mb-8">
              {/* 外框装饰 */}
              <div
                className="absolute -inset-3 border-2 rounded-lg opacity-20 animate-pulse-gentle"
                style={{ borderColor: 'var(--accent)', transform: 'rotate(3deg)' }}
              />
              <div
                className="relative w-24 h-24 rounded-lg flex items-center justify-center animate-seal-stamp"
                style={{
                  background: 'var(--accent)',
                  boxShadow: '3px 3px 0 rgba(139, 35, 35, 0.2), inset 0 0 20px rgba(0,0,0,0.1)'
                }}
              >
                {/* 印章纹理 */}
                <div className="absolute inset-1 border border-white/20 rounded" />
                <span
                  className="text-white text-5xl font-display tracking-wider"
                  style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}
                >
                  榆
                </span>
                {/* 印章边缘磨损效果 */}
                <div className="absolute inset-0 rounded-lg opacity-20"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23n)'/%3E%3C/svg%3E")`,
                    mixBlendMode: 'overlay'
                  }}
                />
              </div>
            </div>

            {/* 校名 - 书法风格 */}
            <h1
              className="calligraphy-title text-4xl md:text-5xl mb-3 animate-brush-stroke"
              style={{ color: 'var(--text-primary)' }}
            >
              榆林学院
            </h1>

            {/* 副标题 */}
            <p
              className="text-lg tracking-[0.3em] animate-fade-in delay-300"
              style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}
            >
              智慧校园助手
            </p>

            {/* 装饰分割线 */}
            <div className="flex items-center justify-center gap-4 mt-6 animate-fade-in delay-400">
              <div className="w-12 h-px" style={{ background: 'linear-gradient(90deg, transparent, var(--accent))' }} />
              <div className="w-2 h-2 rotate-45" style={{ background: 'var(--accent)', opacity: 0.6 }} />
              <div className="w-12 h-px" style={{ background: 'linear-gradient(90deg, var(--accent), transparent)' }} />
            </div>
          </div>

          {/* 登录卡片 */}
          <div
            className="paper-card rounded-2xl p-8 animate-slide-up delay-200"
            style={{ boxShadow: 'var(--shadow-medium)' }}
          >
            {/* 卡片顶部装饰条 */}
            <div
              className="absolute top-0 left-8 right-8 h-1 rounded-b"
              style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-gold), var(--accent))' }}
            />

            {/* 欢迎语 */}
            <div className="text-center mb-8">
              <h2
                className="text-2xl font-heading font-semibold mb-2"
                style={{ color: 'var(--text-primary)', letterSpacing: '0.1em' }}
              >
                欢迎归来
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                请输入您的学号和密码
              </p>
            </div>

            {/* 错误提示 */}
            {error && (
              <div
                className="mb-6 p-4 rounded-xl text-sm animate-scale-in flex items-center gap-3"
                style={{
                  background: 'rgba(168, 0, 0, 0.08)',
                  border: '1px solid rgba(168, 0, 0, 0.15)',
                  color: '#A80000'
                }}
              >
                <span className="w-5 h-5 rounded border-2 border-current flex items-center justify-center text-xs">!</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 用户名输入 */}
              <div className="space-y-2">
                <label
                  className="block text-sm font-medium"
                  style={{ color: 'var(--text-secondary)', letterSpacing: '0.05em' }}
                >
                  学号
                </label>
                <div className="relative group">
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="input-field py-4 text-base"
                    placeholder="请输入学号"
                    style={{ fontFamily: 'var(--font-body)' }}
                  />
                  {/* 聚焦时的装饰线 */}
                  <div
                    className="absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-500 group-focus-within:w-full"
                    style={{ background: 'var(--accent)' }}
                  />
                </div>
              </div>

              {/* 密码输入 */}
              <div className="space-y-2">
                <label
                  className="block text-sm font-medium"
                  style={{ color: 'var(--text-secondary)', letterSpacing: '0.05em' }}
                >
                  密码
                </label>
                <div className="relative group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="input-field py-4 pr-12 text-base"
                    placeholder="请输入密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 transition-all duration-300 hover:scale-110"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  <div
                    className="absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-500 group-focus-within:w-full"
                    style={{ background: 'var(--accent)' }}
                  />
                </div>
              </div>

              {/* 记住我和忘记密码 */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={formData.rememberMe}
                      onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div
                      className="w-5 h-5 border-2 rounded transition-all duration-300 peer-checked:border-[var(--accent)] peer-checked:bg-[var(--accent)]"
                      style={{ borderColor: 'var(--border-strong)' }}
                    />
                    <svg
                      className="absolute top-0.5 left-0.5 w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span style={{ color: 'var(--text-muted)' }}>记住登录</span>
                </label>
                <a
                  href="#"
                  className="font-medium transition-colors hover:underline underline-offset-4"
                  style={{ color: 'var(--accent)' }}
                >
                  忘记密码
                </a>
              </div>

              {/* 登录按钮 */}
              <button
                type="submit"
                disabled={isLoading}
                className={cn(
                  "w-full py-4 font-heading font-medium rounded-xl transition-all duration-500",
                  "flex items-center justify-center gap-3",
                  "relative overflow-hidden group",
                  isLoading && "opacity-80 cursor-not-allowed"
                )}
                style={{
                  background: 'var(--accent)',
                  color: 'white',
                  letterSpacing: '0.2em',
                  boxShadow: '0 4px 20px rgba(139, 35, 35, 0.3)'
                }}
              >
                {/* 按钮背景动画 */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
                    animation: 'shimmer 2s infinite'
                  }}
                />

                {isLoading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>登录中...</span>
                  </div>
                ) : (
                  <>
                    <span>登 录</span>
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            {/* 分割线 */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px" style={{ background: 'var(--border-color)' }} />
              <span className="text-xs" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>或</span>
              <div className="flex-1 h-px" style={{ background: 'var(--border-color)' }} />
            </div>

            {/* 演示账号提示 */}
            <div
              className="text-center p-4 rounded-xl"
              style={{ background: 'var(--bg-muted)' }}
            >
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                演示账号：<span className="font-mono" style={{ color: 'var(--text-secondary)' }}>admin</span>
                {' / '}
                <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>123456</span>
              </p>
            </div>
          </div>

          {/* 底部版权信息 */}
          <div className="text-center mt-8 animate-fade-in delay-500">
            <p className="text-xs" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              © 2026 榆林学院 · 智慧校园
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
