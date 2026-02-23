import React, { useState } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, News, Trophy, MapPin, User, LogOut,
  Plus, Clock, MapPin as MapIcon, Calendar, Bell
} from 'lucide-react';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('student');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      onLogin({ username, name: '学生用户' });
      setLoading(false);
    }, 800);
  };

  return (
    <motion.div 
      className="login-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">榆</div>
          <h1 className="login-title">榆林学院</h1>
          <p className="login-subtitle">智慧校园助手</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">学号</label>
            <input
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入学号"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">密码</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? '登录中...' : '登 录'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--ink-light)' }}>
          默认账号: student / 123456
        </p>
      </div>
    </motion.div>
  );
};

const Schedule = () => {
  const [courses] = useState([
    { id: 1, name: '数据结构', teacher: '张教授', location: '教学楼A301', time: '08:00-09:40', day: '周一' },
    { id: 2, name: '操作系统', teacher: '李老师', location: '实验楼B205', time: '10:00-11:40', day: '周一' },
    { id: 3, name: '计算机网络', teacher: '王教授', location: '教学楼B402', time: '14:00-15:40', day: '周二' },
    { id: 4, name: '数据库原理', teacher: '刘老师', location: '实验楼A101', time: '16:00-17:40', day: '周二' },
    { id: 5, name: '软件工程', teacher: '陈教授', location: '教学楼C301', time: '08:00-09:40', day: '周三' },
  ]);

  const days = ['周一', '周二', '周三', '周四', '周五'];
  const [activeDay, setActiveDay] = useState('周一');

  const filteredCourses = courses.filter(c => c.day === activeDay);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <h2 className="page-title">我的课表</h2>
      
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="tabs">
          {days.map(day => (
            <button
              key={day}
              className={`tab ${activeDay === day ? 'active' : ''}`}
              onClick={() => setActiveDay(day)}
            >
              {day}
            </button>
          ))}
        </div>
        
        <div className="grid grid-4" style={{ marginTop: '1rem' }}>
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course, index) => (
              <motion.div
                key={course.id}
                className="card"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                style={{ padding: '1rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Clock size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-light)' }}>{course.time}</span>
                </div>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{course.name}</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-light)' }}>{course.teacher}</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-light)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <MapPin size={12} /> {course.location}
                </p>
              </motion.div>
            ))
          ) : (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
              <p>当天没有课程</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-3">
        <div className="card stat-card">
          <div className="stat-value">{courses.length}</div>
          <div className="stat-label">本周课程</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--gold)' }}>5</div>
          <div className="stat-label">上课天数</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--ink-light)' }}>20</div>
          <div className="stat-label">总课时</div>
        </div>
      </div>
    </motion.div>
  );
};

const NewsPage = () => {
  const [news] = useState([
    { id: 1, title: '榆林学院举办2024年春季运动会', date: '2024-03-15', category: '校园活动', views: 1234 },
    { id: 2, title: '关于开展2024年大学生创新创业大赛的通知', date: '2024-03-14', category: '竞赛通知', views: 892 },
    { id: 3, title: '图书馆新增电子资源数据库的通知', date: '2024-03-13', category: '资源动态', views: 567 },
    { id: 4, title: '2024年春季学期选课通知', date: '2024-03-12', category: '教务信息', views: 2341 },
    { id: 5, title: '关于举办就业招聘会的公告', date: '2024-03-11', category: '就业信息', views: 1567 },
    { id: 6, title: '榆林学院与企业签订产学研合作协议', date: '2024-03-10', category: '合作交流', views: 789 },
  ]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <h2 className="page-title">资讯中心</h2>
      
      <div className="card">
        {news.map((item, index) => (
          <motion.div 
            key={item.id}
            className="news-item"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <h4>{item.title}</h4>
            <div className="news-meta">
              <span className="badge">{item.category}</span>
              <span>{item.date}</span>
              <span>👁 {item.views}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const Competition = () => {
  const [competitions] = useState([
    { id: 1, name: '中国国际大学生创新大赛', level: '国家级', deadline: '2024-04-20', category: '创新创业' },
    { id: 2, name: '全国大学生数学建模竞赛', level: '国家级', deadline: '2024-05-10', category: '学术竞赛' },
    { id: 3, name: '陕西省大学生程序设计竞赛', level: '省级', deadline: '2024-04-15', category: '技能竞赛' },
    { id: 4, name: '全国大学生英语竞赛', level: '国家级', deadline: '2024-04-01', category: '学科竞赛' },
  ]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <h2 className="page-title">竞赛管理</h2>
      
      <div className="grid grid-2">
        {competitions.map((comp, index) => (
          <motion.div
            key={comp.id}
            className="card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="card-header">
              <h3 className="card-title">
                <Trophy size={20} style={{ color: 'var(--gold)' }} />
                {comp.name}
              </h3>
              <span className={`badge ${comp.level === '国家级' ? '' : 'badge-gold'}`}>
                {comp.level}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--ink-light)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Calendar size={14} /> 截止: {comp.deadline}
              </span>
              <span>{comp.category}</span>
            </div>
            <button className="btn btn-secondary" style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}>
              查看详情
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const MapPage = () => {
  const locations = [
    { id: 1, name: '教学楼A', type: '教学楼' },
    { id: 2, name: '教学楼B', type: '教学楼' },
    { id: 3, name: '图书馆', type: '图书馆' },
    { id: 4, name: '体育馆', type: '运动场' },
    { id: 5, name: '食堂', type: '餐饮' },
    { id: 6, name: '宿舍楼', type: '宿舍' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <h2 className="page-title">校园地图</h2>
      
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <MapIcon size={20} />
              校园导航
            </h3>
          </div>
          
          <div className="form-group">
            <label className="form-label">目的地</label>
            <select className="form-input">
              <option>选择目的地...</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.name}>{loc.name} ({loc.type})</option>
              ))}
            </select>
          </div>
          
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            规划路线
          </button>
          
          <div style={{ marginTop: '1.5rem' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--ink-light)' }}>热门地点</h4>
            {locations.slice(0, 4).map(loc => (
              <div 
                key={loc.id}
                style={{ 
                  padding: '0.75rem', 
                  background: 'var(--paper)', 
                  borderRadius: '8px', 
                  marginBottom: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <strong>{loc.name}</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-light)', marginLeft: '0.5rem' }}>
                  {loc.type}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">地图预览</h3>
          </div>
          <div className="map-container">
            <div style={{ textAlign: 'center' }}>
              <MapIcon size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p>地图加载中...</p>
              <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                榆林学院 · 陕西省榆林市
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Profile = ({ user, onLogout }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <h2 className="page-title">个人中心</h2>
      
      <div className="card" style={{ textAlign: 'center', padding: '2rem', marginBottom: '1.5rem' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1rem',
          color: 'white',
          fontSize: '2rem',
          fontFamily: 'Noto Serif SC',
          fontWeight: 'bold'
        }}>
          {user?.username?.[0]?.toUpperCase() || 'S'}
        </div>
        <h3 style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{user?.name || '学生用户'}</h3>
        <p style={{ color: 'var(--ink-light)', fontSize: '0.9rem' }}>学号: {user?.username || 'student'}</p>
      </div>
      
      <div className="grid grid-2">
        <div className="card">
          <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={18} /> 提醒设置
          </h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0' }}>
            <span>课前提醒</span>
            <input type="checkbox" defaultChecked style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0' }}>
            <span>资讯通知</span>
            <input type="checkbox" defaultChecked style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0' }}>
            <span>竞赛提醒</span>
            <input type="checkbox" style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }} />
          </div>
        </div>
        
        <div className="card">
          <h4 style={{ marginBottom: '1rem' }}>关于</h4>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-light)', lineHeight: '1.8' }}>
            榆林学院智慧校园助手<br/>
            版本: 1.0.0<br/>
            基于 Python + React 构建
          </p>
        </div>
      </div>
      
      <button 
        onClick={onLogout}
        className="btn btn-secondary" 
        style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}
      >
        <LogOut size={18} /> 退出登录
      </button>
    </motion.div>
  );
};

const Layout = ({ children, user, onLogout }) => {
  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <div className="logo-icon">榆</div>
          <span className="logo-text">智慧校园</span>
        </div>
        <nav className="nav">
          <NavLink to="/schedule" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <BookOpen size={16} /> 课表
          </NavLink>
          <NavLink to="/news" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <News size={16} /> 资讯
          </NavLink>
          <NavLink to="/competition" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <Trophy size={16} /> 竞赛
          </NavLink>
          <NavLink to="/map" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <MapPin size={16} /> 地图
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <User size={16} /> 我的
          </NavLink>
        </nav>
      </header>
      
      <main className="main-content">
        <AnimatePresence mode="wait">
          {children}
        </AnimatePresence>
      </main>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <Layout user={user} onLogout={() => setUser(null)}>
      <Routes>
        <Route path="/" element={<Navigate to="/schedule" replace />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/competition" element={<Competition />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/profile" element={<Profile user={user} onLogout={() => setUser(null)} />} />
      </Routes>
    </Layout>
  );
}

export default App;
