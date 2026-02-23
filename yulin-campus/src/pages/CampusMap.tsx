import { useState, useEffect, useCallback } from 'react'
import {
  Map,
  Search,
  Navigation,
  Building2,
  Utensils,
  BookOpen,
  Hospital,
  X,
  ZoomIn,
  ZoomOut,
  Locate,
  ChevronRight,
  Compass,
  Home,
  Dumbbell,
  MapPin,
  Clock,
  Navigation2,
  Footprints
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { placeApi, Place as ApiPlace } from '@/api'

interface Place {
  id: number
  name: string
  category: '教学' | '餐饮' | '住宿' | '运动' | '医疗' | '行政'
  building: string
  floor?: string
  description: string
  coordinates: { x: number; y: number }
}

const places: Place[] = [
  { id: 1, name: '教学楼A', category: '教学', building: 'A座', floor: '1-5层', description: '主要教学楼，包含大中小各类教室', coordinates: { x: 20, y: 25 } },
  { id: 2, name: '教学楼B', category: '教学', building: 'B座', floor: '1-6层', description: '理科教学楼，配备现代化实验室', coordinates: { x: 45, y: 25 } },
  { id: 3, name: '教学楼C', category: '教学', building: 'C座', floor: '1-4层', description: '多媒体教学楼', coordinates: { x: 75, y: 25 } },
  { id: 4, name: '图书馆', category: '教学', building: '主楼', floor: '1-6层', description: '藏书丰富，设施完善的学习场所', coordinates: { x: 20, y: 50 } },
  { id: 5, name: '第一食堂', category: '餐饮', building: '学生食堂', description: '可容纳2000人用餐', coordinates: { x: 25, y: 75 } },
  { id: 6, name: '第二食堂', category: '餐饮', building: '学生食堂', description: '特色美食广场', coordinates: { x: 50, y: 75 } },
  { id: 7, name: '体育馆', category: '运动', building: '室内体育馆', description: '篮球场、羽毛球馆、游泳池', coordinates: { x: 80, y: 60 } },
  { id: 8, name: '田径场', category: '运动', building: '室外运动场', description: '标准400米跑道', coordinates: { x: 80, y: 85 } },
  { id: 9, name: '学生宿舍1号楼', category: '住宿', building: '宿舍区', description: '4人间，配备空调', coordinates: { x: 10, y: 90 } },
  { id: 10, name: '学生宿舍2号楼', category: '住宿', building: '宿舍区', description: '6人间，配备空调', coordinates: { x: 40, y: 90 } },
  { id: 11, name: '校医院', category: '医疗', building: '医疗中心', description: '24小时医疗服务', coordinates: { x: 70, y: 85 } },
  { id: 12, name: '行政楼', category: '行政', building: '主楼', description: '学校行政办公场所', coordinates: { x: 50, y: 50 } },
]

const categories = ['全部', '教学', '餐饮', '住宿', '运动', '医疗', '行政']

const categoryConfig: Record<string, { icon: React.ReactNode; accent: string; light: string }> = {
  '教学': { icon: <BookOpen className="w-4 h-4" />, accent: '#4A6B8A', light: 'rgba(74, 107, 138, 0.08)' },
  '餐饮': { icon: <Utensils className="w-4 h-4" />, accent: '#C9A227', light: 'rgba(201, 162, 39, 0.08)' },
  '住宿': { icon: <Home className="w-4 h-4" />, accent: '#6B4A8A', light: 'rgba(107, 74, 138, 0.08)' },
  '运动': { icon: <Dumbbell className="w-4 h-4" />, accent: '#2D5A4A', light: 'rgba(45, 90, 74, 0.08)' },
  '医疗': { icon: <Hospital className="w-4 h-4" />, accent: '#A80000', light: 'rgba(168, 0, 0, 0.08)' },
  '行政': { icon: <Building2 className="w-4 h-4" />, accent: '#76604E', light: 'rgba(118, 96, 78, 0.08)' },
}

interface NavigationInfo {
  destination: Place
  distance: number // 米
  walkTime: number // 分钟
  isNavigating: boolean
}

export default function CampusMap() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [zoom, setZoom] = useState(1)
  const [userLocation, setUserLocation] = useState({ x: 30, y: 75 })
  const [placeList, setPlaceList] = useState<Place[]>(places)
  const [loading, setLoading] = useState(true)
  const [isLocating, setIsLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [navigationInfo, setNavigationInfo] = useState<NavigationInfo | null>(null)
  const [searchResults, setSearchResults] = useState<Place[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)

  // 从后端加载地点数据
  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        const data = await placeApi.getAll(selectedCategory !== '全部' ? selectedCategory : undefined)
        const formattedPlaces: Place[] = data.map(p => ({
          id: p.id,
          name: p.name,
          category: p.category as '教学' | '餐饮' | '住宿' | '运动' | '医疗' | '行政',
          building: p.building || '',
          floor: p.floor,
          description: p.description || '',
          coordinates: p.coordinates
        }))
        setPlaceList(formattedPlaces)
      } catch (err) {
        console.error('Failed to fetch places:', err)
        // 使用默认数据
      }
      setLoading(false)
    }
    fetchPlaces()
  }, [selectedCategory])

  // 计算两点之间的距离（米）
  const calculateDistance = useCallback((from: { x: number; y: number }, to: { x: number; y: number }) => {
    // 假设地图100%代表校园1000米
    const dx = (to.x - from.x) * 10
    const dy = (to.y - from.y) * 10
    return Math.round(Math.sqrt(dx * dx + dy * dy))
  }, [])

  // 计算步行时间（分钟）
  const calculateWalkTime = useCallback((distance: number) => {
    // 假设步行速度为 80米/分钟
    return Math.max(1, Math.round(distance / 80))
  }, [])

  // 获取当前位置
  const handleLocate = useCallback(() => {
    setIsLocating(true)
    setLocationError(null)

    if (!navigator.geolocation) {
      setLocationError('您的浏览器不支持定位功能')
      setIsLocating(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // 在实际应用中，需要将GPS坐标转换为地图坐标
        // 这里使用模拟的校园中心位置
        // 榆林学院大致坐标：38.3°N, 109.7°E
        // 简单模拟：将用户位置映射到地图上
        const mapX = 30 + Math.random() * 10 - 5 // 模拟位置波动
        const mapY = 75 + Math.random() * 10 - 5
        setUserLocation({ x: mapX, y: mapY })
        setIsLocating(false)
      },
      (error) => {
        let errorMsg = '定位失败'
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMsg = '请允许获取位置权限'
            break
          case error.POSITION_UNAVAILABLE:
            errorMsg = '位置信息不可用'
            break
          case error.TIMEOUT:
            errorMsg = '定位请求超时'
            break
        }
        setLocationError(errorMsg)
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [])

  // 开始导航
  const startNavigation = useCallback((destination: Place) => {
    const distance = calculateDistance(userLocation, destination.coordinates)
    const walkTime = calculateWalkTime(distance)
    setNavigationInfo({
      destination,
      distance,
      walkTime,
      isNavigating: true
    })
    setSelectedPlace(destination)
  }, [userLocation, calculateDistance, calculateWalkTime])

  // 停止导航
  const stopNavigation = useCallback(() => {
    setNavigationInfo(null)
  }, [])

  // 搜索功能
  useEffect(() => {
    if (searchTerm.trim()) {
      const results = placeList.filter(place =>
        place.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        place.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        place.building.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setSearchResults(results)
      setShowSearchResults(true)
    } else {
      setSearchResults([])
      setShowSearchResults(false)
    }
  }, [searchTerm, placeList])

  const filteredPlaces = placeList.filter(place => {
    const matchesSearch = place.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      place.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === '全部' || place.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(74, 107, 138, 0.08)' }}>
            <Compass className="w-5 h-5" style={{ color: '#4A6B8A' }} />
          </div>
          <div>
            <h2 className="calligraphy-title text-3xl md:text-4xl" style={{ color: 'var(--text-primary)' }}>
              校园地图
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              探索榆林学院校园
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 地图区域 */}
        <div className="lg:col-span-3">
          <div className="paper-card rounded-3xl overflow-hidden">
            {/* 顶部工具栏 */}
            <div className="p-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                    style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => searchTerm && setShowSearchResults(true)}
                    placeholder="搜索地点..."
                    className="input-field pl-12"
                  />

                  {/* 搜索结果下拉 */}
                  {showSearchResults && searchResults.length > 0 && (
                    <div
                      className="absolute top-full left-0 right-0 mt-2 rounded-xl shadow-lg overflow-hidden z-10"
                      style={{ background: 'var(--bg-surface)' }}
                    >
                      {searchResults.slice(0, 5).map((place) => {
                        const config = categoryConfig[place.category]
                        return (
                          <button
                            key={place.id}
                            onClick={() => {
                              setSelectedPlace(place)
                              setShowSearchResults(false)
                              setSearchTerm('')
                            }}
                            className="w-full p-3 flex items-center gap-3 transition-colors hover:bg-[var(--bg-muted)]"
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                              style={{ background: config?.accent || '#76604E' }}
                            >
                              {config?.icon}
                            </div>
                            <div className="text-left">
                              <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                                {place.name}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                {place.building}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* 缩放控制 */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleLocate}
                    disabled={isLocating}
                    className={cn(
                      "p-3 rounded-xl transition-all duration-300 hover:scale-105",
                      isLocating && "animate-pulse"
                    )}
                    style={{
                      background: isLocating ? 'var(--accent)' : 'var(--bg-muted)',
                      color: isLocating ? 'white' : 'var(--text-secondary)'
                    }}
                    title="定位当前位置"
                  >
                    <Locate className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                    className="p-3 rounded-xl transition-all duration-300 hover:scale-105"
                    style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                  >
                    <ZoomOut className="w-5 h-5" />
                  </button>
                  <span className="text-sm font-mono w-16 text-center" style={{ color: 'var(--text-muted)' }}>
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                    className="p-3 rounded-xl transition-all duration-300 hover:scale-105"
                    style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                  >
                    <ZoomIn className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* 定位错误提示 */}
              {locationError && (
                <div
                  className="mt-3 p-3 rounded-xl flex items-center gap-2 text-sm"
                  style={{ background: 'rgba(168, 0, 0, 0.1)', color: '#A80000' }}
                >
                  <MapPin className="w-4 h-4" />
                  {locationError}
                  <button
                    onClick={() => setLocationError(null)}
                    className="ml-auto"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* 分类筛选 */}
              <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300 flex items-center gap-2",
                      selectedCategory === cat ? "shadow-md" : ""
                    )}
                    style={{
                      background: selectedCategory === cat ? 'var(--accent)' : 'var(--bg-muted)',
                      color: selectedCategory === cat ? 'white' : 'var(--text-secondary)'
                    }}
                  >
                    {cat !== '全部' && categoryConfig[cat]?.icon}
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* 地图画布 */}
            <div
              className="relative h-[500px] overflow-hidden"
              style={{ background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-muted) 100%)' }}
            >
              {/* 网格背景 */}
              <div className="absolute inset-0 opacity-20">
                <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--accent)" strokeWidth="0.3" opacity="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              </div>

              {/* 校园边界 */}
              <div
                className="absolute inset-6 border-2 rounded-3xl transition-all duration-300"
                style={{
                  borderColor: 'var(--accent)',
                  opacity: 0.2,
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center'
                }}
              >
                {/* 校名标签 */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-6 py-2 rounded-lg shadow-lg"
                  style={{ background: 'var(--accent)', color: 'white' }}>
                  <span className="font-display text-lg" style={{ letterSpacing: '0.2em' }}>榆林学院</span>
                </div>

                {/* 区域标签 */}
                <div
                  className="absolute text-xs font-medium px-2 py-1 rounded"
                  style={{ top: '8%', left: '35%', color: 'var(--text-muted)', background: 'var(--bg-muted)' }}
                >
                  教学区
                </div>
                <div
                  className="absolute text-xs font-medium px-2 py-1 rounded"
                  style={{ top: '28%', left: '45%', color: 'var(--text-muted)', background: 'var(--bg-muted)' }}
                >
                  行政区
                </div>
                <div
                  className="absolute text-xs font-medium px-2 py-1 rounded"
                  style={{ top: '45%', left: '35%', color: 'var(--text-muted)', background: 'var(--bg-muted)' }}
                >
                  生活区
                </div>
                <div
                  className="absolute text-xs font-medium px-2 py-1 rounded"
                  style={{ top: '58%', left: '65%', color: 'var(--text-muted)', background: 'var(--bg-muted)' }}
                >
                  体育区
                </div>
                <div
                  className="absolute text-xs font-medium px-2 py-1 rounded"
                  style={{ top: '68%', left: '15%', color: 'var(--text-muted)', background: 'var(--bg-muted)' }}
                >
                  公寓区
                </div>

                {/* 道路示意线 */}
                <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.1 }}>
                  {/* 主干道 */}
                  <line x1="50%" y1="5%" x2="50%" y2="95%" stroke="var(--accent)" strokeWidth="4" />
                  <line x1="10%" y1="50%" x2="90%" y2="50%" stroke="var(--accent)" strokeWidth="4" />
                  <line x1="10%" y1="75%" x2="90%" y2="75%" stroke="var(--accent)" strokeWidth="2" />
                  <line x1="25%" y1="15%" x2="85%" y2="15%" stroke="var(--accent)" strokeWidth="2" />
                </svg>
              </div>

              {/* 导航路线（如果正在导航） */}
              {navigationInfo && (
                <svg
                  className="absolute inset-0 pointer-events-none"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
                >
                  <line
                    x1={`${userLocation.x}%`}
                    y1={`${userLocation.y}%`}
                    x2={`${navigationInfo.destination.coordinates.x}%`}
                    y2={`${navigationInfo.destination.coordinates.y}%`}
                    stroke="var(--accent)"
                    strokeWidth="3"
                    strokeDasharray="8,4"
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {/* 地点标记 */}
              <div
                className="absolute inset-0 transition-transform duration-300"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
              >
                {filteredPlaces.map((place, index) => {
                  const config = categoryConfig[place.category]
                  const isSelected = selectedPlace?.id === place.id
                  const isNavTarget = navigationInfo?.destination.id === place.id

                  return (
                    <button
                      key={place.id}
                      onClick={() => setSelectedPlace(place)}
                      className={cn(
                        "absolute w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-lg transition-all duration-300 hover:scale-125",
                        isSelected && "ring-2 ring-white scale-125",
                        isNavTarget && "animate-bounce"
                      )}
                      style={{
                        left: `${place.coordinates.x}%`,
                        top: `${place.coordinates.y}%`,
                        transform: 'translate(-50%, -50%)',
                        background: config?.accent || '#76604E'
                      }}
                      title={place.name}
                    >
                      {config?.icon || (index + 1)}
                    </button>
                  )
                })}

                {/* 用户位置 */}
                <div
                  className="absolute flex items-center justify-center"
                  style={{
                    left: `${userLocation.x}%`,
                    top: `${userLocation.y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  {/* 外圈脉冲动画 */}
                  <div
                    className="absolute w-12 h-12 rounded-full animate-ping opacity-30"
                    style={{ background: '#2D5A4A' }}
                  />
                  {/* 内圈 */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white"
                    style={{ background: 'linear-gradient(135deg, #2D5A4A 0%, #5D7B6F 100%)' }}
                  >
                    <Navigation2 className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* 指南针 */}
              <div className="absolute bottom-4 right-4">
                <button
                  className="p-3 rounded-xl shadow-lg transition-all duration-300 hover:scale-110"
                  style={{ background: 'var(--accent)', color: 'white' }}
                >
                  <Compass className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 侧边栏 */}
        <div className="space-y-6">
          {/* 地点列表 */}
          <div className="paper-card rounded-3xl p-6">
            <h3 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2"
              style={{ color: 'var(--text-primary)' }}>
              <Building2 className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              地点列表
            </h3>

            <div className="space-y-2 max-h-[350px] overflow-y-auto scrollbar-thin">
              {filteredPlaces.map((place) => {
                const config = categoryConfig[place.category]
                const isSelected = selectedPlace?.id === place.id

                return (
                  <button
                    key={place.id}
                    onClick={() => setSelectedPlace(place)}
                    className={cn(
                      "w-full p-3 rounded-xl text-left transition-all duration-300 card-hover",
                      isSelected && "ring-2 ring-[var(--accent)]"
                    )}
                    style={{
                      background: isSelected ? config?.light : 'transparent'
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                        style={{ background: config?.accent || '#76604E' }}
                      >
                        {config?.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          {place.name}
                        </h4>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{place.building}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 导航信息面板 */}
          {navigationInfo && (
            <div
              className="paper-card rounded-2xl p-4 animate-slide-up"
              style={{ background: 'rgba(45, 90, 74, 0.08)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Navigation2 className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                  <span className="font-heading font-semibold" style={{ color: 'var(--text-primary)' }}>
                    导航中
                  </span>
                </div>
                <button
                  onClick={stopNavigation}
                  className="p-1.5 rounded-lg transition-colors hover:bg-[var(--bg-muted)]"
                >
                  <X className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                  <Footprints className="w-4 h-4" />
                  <span>{navigationInfo.distance}米</span>
                </div>
                <div className="flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                  <Clock className="w-4 h-4" />
                  <span>约{navigationInfo.walkTime}分钟</span>
                </div>
              </div>

              <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                目的地：{navigationInfo.destination.name}
              </p>
            </div>
          )}

          {/* 选中地点详情 */}
          {selectedPlace && (
            <div className="paper-card rounded-3xl p-6 animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                  style={{ background: categoryConfig[selectedPlace.category]?.accent || '#76604E' }}
                >
                  {categoryConfig[selectedPlace.category]?.icon}
                </div>
                <button
                  onClick={() => {
                    setSelectedPlace(null)
                    stopNavigation()
                  }}
                  className="p-2 rounded-xl transition-colors hover:bg-[var(--bg-muted)]"
                >
                  <X className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              <h4 className="font-heading text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {selectedPlace.name}
              </h4>

              <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                {selectedPlace.description}
              </p>

              <div className="space-y-2 text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                <p className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  位置：{selectedPlace.building}
                </p>
                {selectedPlace.floor && (
                  <p className="flex items-center gap-2">
                    <Map className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    楼层：{selectedPlace.floor}
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <Footprints className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  距离：{calculateDistance(userLocation, selectedPlace.coordinates)}米
                  （约{calculateWalkTime(calculateDistance(userLocation, selectedPlace.coordinates))}分钟）
                </p>
              </div>

              {navigationInfo?.destination.id === selectedPlace.id ? (
                <button
                  onClick={stopNavigation}
                  className="w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all"
                  style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                >
                  <X className="w-4 h-4" />
                  结束导航
                </button>
              ) : (
                <button
                  onClick={() => startNavigation(selectedPlace)}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  导航到这里
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
