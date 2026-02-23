import { useState, useEffect } from 'react'
import {
  Settings as SettingsIcon,
  Server,
  Wifi,
  WifiOff,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Trash2,
  Globe,
  Database
} from 'lucide-react'
import { configApi } from '@/api'

export default function Settings() {
  const [serverUrl, setServerUrl] = useState('')
  const [inputUrl, setInputUrl] = useState('')
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'checking' | 'connected' | 'failed'>('unknown')
  const [isLocalMode, setIsLocalMode] = useState(true)

  useEffect(() => {
    const savedUrl = configApi.getServerUrl()
    setServerUrl(savedUrl)
    setInputUrl(savedUrl)
    setIsLocalMode(!savedUrl)

    if (savedUrl) {
      checkConnection(savedUrl)
    }
  }, [])

  const checkConnection = async (url: string) => {
    setConnectionStatus('checking')
    try {
      const response = await fetch(`${url}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      })
      if (response.ok) {
        setConnectionStatus('connected')
      } else {
        setConnectionStatus('failed')
      }
    } catch {
      setConnectionStatus('failed')
    }
  }

  const handleSave = () => {
    const url = inputUrl.trim().replace(/\/$/, '') // 移除末尾斜杠
    if (url) {
      configApi.setServerUrl(url)
      setServerUrl(url)
      setIsLocalMode(false)
      checkConnection(url)
    }
  }

  const handleClear = () => {
    configApi.clearServerUrl()
    setServerUrl('')
    setInputUrl('')
    setIsLocalMode(true)
    setConnectionStatus('unknown')
    // 清除本地缓存数据以重新初始化
    localStorage.removeItem('yulin_initialized')
    alert('已切换到本地模式，重启应用后生效')
  }

  const handleRefresh = () => {
    if (serverUrl) {
      checkConnection(serverUrl)
    }
  }

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(74, 107, 138, 0.08)' }}>
            <SettingsIcon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <h2 className="calligraphy-title text-3xl md:text-4xl" style={{ color: 'var(--text-primary)' }}>
              设置
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              配置应用服务器连接
            </p>
          </div>
        </div>
      </div>

      {/* 连接模式卡片 */}
      <div className="paper-card rounded-3xl p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-6">
          {isLocalMode ? (
            <Database className="w-6 h-6" style={{ color: 'var(--accent-gold)' }} />
          ) : (
            <Globe className="w-6 h-6" style={{ color: 'var(--accent)' }} />
          )}
          <div>
            <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              当前模式: {isLocalMode ? '本地存储' : '云端同步'}
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {isLocalMode
                ? '数据保存在本地设备，无需网络连接'
                : '数据从服务器实时同步，需要网络连接'}
            </p>
          </div>
        </div>

        {/* 连接状态 */}
        {!isLocalMode && (
          <div className="flex items-center gap-3 p-4 rounded-xl mb-6"
            style={{
              background: connectionStatus === 'connected'
                ? 'rgba(45, 90, 74, 0.1)'
                : connectionStatus === 'failed'
                  ? 'rgba(168, 0, 0, 0.1)'
                  : 'rgba(74, 107, 138, 0.1)'
            }}>
            {connectionStatus === 'checking' && (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" style={{ color: 'var(--accent)' }} />
                <span style={{ color: 'var(--text-secondary)' }}>正在检查连接...</span>
              </>
            )}
            {connectionStatus === 'connected' && (
              <>
                <Wifi className="w-5 h-5" style={{ color: '#2D5A4A' }} />
                <span style={{ color: '#2D5A4A' }}>服务器连接正常</span>
              </>
            )}
            {connectionStatus === 'failed' && (
              <>
                <WifiOff className="w-5 h-5" style={{ color: '#A80000' }} />
                <span style={{ color: '#A80000' }}>无法连接服务器，将使用本地数据</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* 服务器配置 */}
      <div className="paper-card rounded-3xl p-6 animate-slide-up delay-100">
        <div className="flex items-center gap-3 mb-6">
          <Server className="w-6 h-6" style={{ color: 'var(--accent)' }} />
          <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            服务器地址
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
              API 服务器 URL
            </label>
            <input
              type="url"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="例如: https://your-api.onrender.com/api"
              className="input-field w-full"
            />
            <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
              留空则使用本地存储模式
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={!inputUrl.trim()}
              className="btn-primary flex items-center gap-2"
              style={{ opacity: inputUrl.trim() ? 1 : 0.5 }}
            >
              <CheckCircle className="w-4 h-4" />
              保存并连接
            </button>

            {serverUrl && (
              <>
                <button
                  onClick={handleRefresh}
                  className="px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
                  style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                >
                  <RefreshCw className="w-4 h-4" />
                  重新检测
                </button>

                <button
                  onClick={handleClear}
                  className="px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
                  style={{ background: 'rgba(168, 0, 0, 0.1)', color: '#A80000' }}
                >
                  <Trash2 className="w-4 h-4" />
                  切换本地模式
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 部署说明 */}
      <div className="paper-card rounded-3xl p-6 animate-slide-up delay-200">
        <div className="flex items-center gap-3 mb-4">
          <AlertCircle className="w-6 h-6" style={{ color: 'var(--accent-gold)' }} />
          <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            如何获取服务器地址
          </h3>
        </div>
        <div className="text-sm space-y-2" style={{ color: 'var(--text-secondary)' }}>
          <p>1. 将后端代码部署到 Render、Railway 或其他云平台</p>
          <p>2. 获取部署后的 URL，例如 https://yulin-campus-api.onrender.com</p>
          <p>3. 在上方输入完整 API 地址: https://xxx.onrender.com/api</p>
          <p>4. 点击"保存并连接"即可实时获取竞赛和通知数据</p>
        </div>
      </div>
    </div>
  )
}
