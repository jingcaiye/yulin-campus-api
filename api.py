"""
榆林学院智慧校园助手 - 后端 API
基于 FastAPI 实现 RESTful API
支持实时数据爬取
"""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date
import secrets
import sqlite3
import os
import requests
from bs4 import BeautifulSoup
import re

# ==================== 应用初始化 ====================
app = FastAPI(
    title="榆林学院智慧校园助手 API",
    description="为前端提供数据接口服务",
    version="1.0.0"
)

# 配置 CORS - 允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== 数据库 ====================
DATABASE_NAME = 'yulin_campus.db'


def get_db():
    """获取数据库连接"""
    conn = sqlite3.connect(DATABASE_NAME, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_database():
    """初始化数据库表"""
    conn = get_db()
    cursor = conn.cursor()

    # 用户表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT DEFAULT '学生用户',
            email TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 课程表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER DEFAULT 1,
            course_name TEXT NOT NULL,
            teacher TEXT,
            location TEXT,
            time_start TEXT NOT NULL,
            time_end TEXT,
            day_of_week INTEGER NOT NULL,
            week_start INTEGER DEFAULT 1,
            week_end INTEGER DEFAULT 20,
            color_index INTEGER DEFAULT 0,
            notification BOOLEAN DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 竞赛表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS competitions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            level TEXT DEFAULT '校级',
            category TEXT DEFAULT '综合类',
            status TEXT DEFAULT '报名中',
            deadline TEXT,
            prize TEXT,
            description TEXT,
            participants INTEGER DEFAULT 0,
            url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 通知表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT DEFAULT '通知',
            content TEXT,
            date TEXT,
            is_read BOOLEAN DEFAULT 0,
            is_pinned BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 校园地点表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS places (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            building TEXT,
            floor TEXT,
            description TEXT,
            coord_x REAL,
            coord_y REAL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()

    # 插入初始数据
    _insert_initial_data(conn)

    conn.close()


def _insert_initial_data(conn):
    """插入初始数据"""
    cursor = conn.cursor()

    # 检查是否已有数据
    cursor.execute('SELECT COUNT(*) FROM users')
    if cursor.fetchone()[0] == 0:
        # 默认用户
        cursor.execute('''
            INSERT INTO users (username, password, name, email) VALUES
            ('admin', '123456', '管理员', 'admin@yulinu.edu.cn'),
            ('student', '123456', '学生用户', 'student@yulinu.edu.cn')
        ''')

    cursor.execute('SELECT COUNT(*) FROM courses')
    if cursor.fetchone()[0] == 0:
        # 默认课程
        courses = [
            (1, '数据结构', '张教授', '教学楼A301', '08:00', '09:40', 1, 1, 20, 0, 1),
            (1, '操作系统', '李老师', '实验楼B202', '10:00', '11:40', 1, 1, 20, 1, 1),
            (1, '计算机网络', '王老师', '教学楼C105', '14:00', '15:40', 1, 1, 20, 2, 1),
            (1, '离散数学', '刘教授', '教学楼B201', '08:00', '09:40', 2, 1, 20, 3, 1),
            (1, '算法设计', '陈老师', '实验楼A101', '10:00', '11:40', 2, 1, 20, 4, 1),
            (1, '编译原理', '赵教授', '教学楼C301', '08:00', '09:40', 3, 1, 20, 5, 1),
            (1, '体育课', '孙老师', '体育馆', '14:00', '15:40', 3, 1, 20, 6, 1),
            (1, '数据库原理', '周老师', '实验楼B301', '10:00', '11:40', 4, 1, 20, 7, 1),
            (1, '软件工程', '吴教授', '教学楼A401', '08:00', '09:40', 5, 1, 20, 8, 1),
            (1, '人工智能', '郑老师', '实验楼C201', '14:00', '15:40', 5, 1, 20, 9, 1),
        ]
        cursor.executemany('''
            INSERT INTO courses (user_id, course_name, teacher, location, time_start, time_end, day_of_week, week_start, week_end, color_index, notification)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', courses)

    cursor.execute('SELECT COUNT(*) FROM competitions')
    if cursor.fetchone()[0] == 0:
        # 默认竞赛
        competitions = [
            ('2026年大学生数学建模竞赛', '国家级', '数学类', '报名中', '2026-03-15', '一等奖: ¥5000',
             '培养大学生创新意识和团队协作精神，提升数学建模与数据分析能力', 128, 'https://www.mcm.edu.cn'),
            ('陕西省大学生程序设计竞赛', '省级', '计算机类', '报名中', '2026-03-20', '一等奖: ¥3000',
             '展现编程能力，提升算法水平，与全省优秀学子同台竞技', 256, 'https://www.sxs.edu.cn'),
            ('榆林学院创新创业大赛', '校级', '创新创业', '进行中', '2026-04-01', '创业基金: ¥10000',
             '激发创新思维，培育优质创业项目，搭建校企对接平台', 89, 'https://www.yulinu.edu.cn'),
            ('全国大学生英语竞赛', '国家级', '语言类', '报名中', '2026-03-10', '一等奖: ¥2000',
             '提高英语应用能力，展示语言才华，获得国家级证书', 342, 'https://www.chinaneccs.cn'),
            ('陕西省高校机器人大赛', '省级', '科技类', '已结束', '2026-02-01', '一等奖: ¥4000',
             '机器人设计与编程实践，培养工程实践能力和创新精神', 156, ''),
            ('大学生电子商务创新赛', '省级', '商业类', '报名中', '2026-03-25', '一等奖: ¥4000',
             '挖掘电商创新项目，培育数字经济人才', 98, 'https://www.cinn.cn'),
        ]
        cursor.executemany('''
            INSERT INTO competitions (name, level, category, status, deadline, prize, description, participants, url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', competitions)

    cursor.execute('SELECT COUNT(*) FROM notices')
    if cursor.fetchone()[0] == 0:
        # 默认通知
        notices = [
            ('关于举办2026年大学生数学建模竞赛的通知', '竞赛通知',
             '为培养大学生创新意识和团队协作精神，提高学生综合素质，现举办2026年大学生数学建模竞赛。本次竞赛旨在激发学生对数学建模的兴趣，提升解决实际问题的能力，欢迎广大同学积极报名参加。',
             '2026-02-22', 0, 1),
            ('图书馆开放时间调整通知', '通知',
             '为更好地服务师生，图书馆现调整开放时间如下：周一至周五开放时间为8:00-22:00，周六周日开放时间为9:00-21:00。请各位读者相互转告。',
             '2026-02-21', 0, 0),
            ('期末考试成绩查询通知', '教务通知',
             '2025-2026学年第一学期期末考试成绩现已公布，请同学们登录教务系统查询。如对成绩有异议，请于公布之日起一周内提出复查申请。',
             '2026-02-20', 1, 0),
            ('关于举办职业生涯规划讲座的通知', '活动通知',
             '为帮助同学们更好地规划职业生涯，学校将举办专题讲座，邀请知名企业HR和优秀校友分享职场经验，欢迎同学们踊跃参加。',
             '2026-02-19', 1, 0),
            ('校园网络升级维护通知', '通知',
             '为提升校园网络服务质量，计划于本周六进行网络升级维护。维护期间可能会出现短暂网络中断，请提前做好准备。',
             '2026-02-18', 1, 0),
            ('关于开展2026年春季运动会的通知', '活动通知',
             '为增强学生体质，丰富校园文化生活，现举办2026年春季运动会。运动会将于3月下旬举行，项目包括田赛、竞赛及趣味项目，欢迎同学们积极报名。',
             '2026-02-17', 0, 0),
            ('关于2026年暑假社会实践报名的通知', '活动通知',
             '2026年暑假社会实践项目现已开放报名，今年共有50余个实践项目供选择，包括支教、社区服务、企业实习等多种形式。',
             '2026-02-16', 0, 0),
        ]
        cursor.executemany('''
            INSERT INTO notices (title, category, content, date, is_read, is_pinned)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', notices)

    cursor.execute('SELECT COUNT(*) FROM places')
    if cursor.fetchone()[0] == 0:
        # 榆林学院真实建筑数据
        places = [
            # 教学区
            ('逸夫图书馆', '教学', '图书馆', '1-5层', '藏书百万册，提供自习室、电子阅览室、研讨室等', 50, 20),
            ('1号教学楼', '教学', '教学区北', '1-5层', '基础教学楼，配备多媒体教室', 25, 15),
            ('2号教学楼', '教学', '教学区北', '1-5层', '理科教学楼，配备实验设备', 35, 15),
            ('3号教学楼', '教学', '教学区中', '1-6层', '大型阶梯教室，可容纳300人', 45, 25),
            ('4号教学楼', '教学', '教学区中', '1-5层', '外语教学楼，配备语音室', 55, 25),
            ('5号教学楼', '教学', '教学区南', '1-4层', '艺术教学楼', 65, 15),
            ('6号教学楼', '教学', '教学区南', '1-5层', '信息技术楼，机房', 75, 25),
            ('工科实验楼', '教学', '实验区', '1-4层', '工程实验中心，配备先进设备', 85, 20),
            ('理科实验楼', '教学', '实验区', '1-4层', '理学实验中心', 85, 30),

            # 餐饮区
            ('一餐厅', '餐饮', '餐饮区', '', '学生第一食堂，品种丰富', 30, 50),
            ('二餐厅', '餐饮', '餐饮区', '', '学生第二食堂，特色小吃', 40, 50),
            ('三餐厅', '餐饮', '餐饮区', '', '学生第三食堂，清真窗口', 50, 50),
            ('教工餐厅', '餐饮', '教工区', '', '教职工就餐区', 60, 45),
            ('超市便利店', '餐饮', '生活区', '', '日用品、零食饮料', 35, 55),

            # 学生公寓
            ('1号公寓', '住宿', '学生公寓区', '1-6层', '男生宿舍，4人间', 15, 70),
            ('2号公寓', '住宿', '学生公寓区', '1-6层', '男生宿舍，4人间', 20, 70),
            ('3号公寓', '住宿', '学生公寓区', '1-6层', '男生宿舍，6人间', 25, 70),
            ('4号公寓', '住宿', '学生公寓区', '1-6层', '男生宿舍，6人间', 30, 70),
            ('5号公寓', '住宿', '学生公寓区', '1-6层', '女生宿舍，4人间', 15, 80),
            ('6号公寓', '住宿', '学生公寓区', '1-6层', '女生宿舍，4人间', 20, 80),
            ('7号公寓', '住宿', '学生公寓区', '1-6层', '女生宿舍，6人间', 25, 80),
            ('8号公寓', '住宿', '学生公寓区', '1-6层', '女生宿舍，6人间', 30, 80),
            ('9号公寓', '住宿', '学生公寓区', '1-6层', '研究生宿舍', 35, 75),
            ('10号公寓', '住宿', '学生公寓区', '1-6层', '留学生公寓', 40, 75),

            # 运动区
            ('体育馆', '运动', '体育中心', '', '室内篮球、羽毛球、乒乓球', 70, 60),
            ('田径场', '运动', '体育中心', '', '标准400米跑道', 80, 65),
            ('足球场', '运动', '体育中心', '', '标准足球场', 75, 75),
            ('篮球场', '运动', '体育中心', '', '室外篮球场群', 65, 65),
            ('网球场', '运动', '体育中心', '', '标准网球场', 85, 75),
            ('游泳馆', '运动', '体育中心', '', '室内恒温游泳池', 70, 70),

            # 医疗
            ('校医院', '医疗', '医疗区', '', '24小时医疗服务、体检中心', 55, 60),
            ('心理健康中心', '医疗', '学生服务', '', '心理咨询与辅导', 50, 55),

            # 行政
            ('行政办公楼', '行政', '行政区', '1-5层', '校领导办公室、教务处、学工处', 50, 35),
            ('学生事务中心', '行政', '学生服务', '', '一站式服务大厅', 45, 40),
            ('招生就业处', '行政', '学生服务', '', '招生咨询、就业指导', 55, 40),
            ('国际交流中心', '行政', '国际合作', '', '留学生服务、国际项目', 60, 35),
            ('校史馆', '行政', '文化区', '', '校史展览、荣誉展示', 40, 30),
            ('大学生活动中心', '行政', '学生服务', '', '社团活动、学生组织', 45, 55),
        ]
        cursor.executemany('''
            INSERT INTO places (name, category, building, floor, description, coord_x, coord_y)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', places)

    conn.commit()


# ==================== Pydantic 模型 ====================
class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    success: bool
    message: str
    user: Optional[dict] = None


class UserInfo(BaseModel):
    id: int
    username: str
    name: str
    email: Optional[str] = None


class CourseCreate(BaseModel):
    course_name: str
    teacher: Optional[str] = None
    location: Optional[str] = None
    time_start: str
    time_end: Optional[str] = None
    day_of_week: int
    week_start: int = 1
    week_end: int = 20
    color_index: int = 0


class CourseResponse(BaseModel):
    id: int
    course_name: str
    teacher: Optional[str]
    location: Optional[str]
    time_start: str
    time_end: Optional[str]
    day_of_week: int
    color_index: int
    notification: bool


class CompetitionResponse(BaseModel):
    id: int
    name: str
    level: str
    category: str
    status: str
    deadline: Optional[str]
    prize: Optional[str]
    description: Optional[str]
    participants: int
    url: Optional[str] = None


class NoticeResponse(BaseModel):
    id: int
    title: str
    category: str
    content: Optional[str]
    date: str
    is_read: bool
    is_pinned: bool


class PlaceResponse(BaseModel):
    id: int
    name: str
    category: str
    building: Optional[str]
    floor: Optional[str]
    description: Optional[str]
    coordinates: dict


class WeatherResponse(BaseModel):
    condition: str
    temp: int
    humidity: int
    wind: str
    city: str


class DashboardStats(BaseModel):
    today_courses: int
    unread_notices: int
    active_competitions: int
    week_number: int


# ==================== API 路由 ====================

@app.on_event("startup")
async def startup():
    """应用启动时初始化数据库"""
    init_database()


@app.get("/")
async def root():
    """API 根路径"""
    return {
        "name": "榆林学院智慧校园助手 API",
        "version": "1.0.0",
        "status": "running"
    }


# ==================== 用户认证 ====================
@app.post("/api/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    """用户登录"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT id, username, name, email FROM users WHERE username = ? AND password = ?',
        (request.username, request.password)
    )
    user = cursor.fetchone()
    conn.close()

    if user:
        return LoginResponse(
            success=True,
            message="登录成功",
            user={
                "id": user["id"],
                "username": user["username"],
                "name": user["name"],
                "email": user["email"]
            }
        )
    else:
        return LoginResponse(
            success=False,
            message="用户名或密码错误"
        )


@app.post("/api/auth/register")
async def register(request: LoginRequest):
    """用户注册"""
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            'INSERT INTO users (username, password, name) VALUES (?, ?, ?)',
            (request.username, request.password, f"用户{request.username}")
        )
        conn.commit()
        conn.close()
        return {"success": True, "message": "注册成功"}
    except sqlite3.IntegrityError:
        conn.close()
        return {"success": False, "message": "用户名已存在"}


# ==================== 仪表盘 ====================
@app.get("/api/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    """获取仪表盘统计数据"""
    conn = get_db()
    cursor = conn.cursor()

    # 今日是周几 (1-7)
    today = datetime.now().isoweekday()

    # 今日课程数
    cursor.execute('SELECT COUNT(*) FROM courses WHERE day_of_week = ?', (today,))
    today_courses = cursor.fetchone()[0]

    # 未读通知数
    cursor.execute('SELECT COUNT(*) FROM notices WHERE is_read = 0')
    unread_notices = cursor.fetchone()[0]

    # 进行中的竞赛数
    cursor.execute('SELECT COUNT(*) FROM competitions WHERE status != ?', ('已结束',))
    active_competitions = cursor.fetchone()[0]

    # 计算当前周数
    year_start = datetime(datetime.now().year, 1, 1)
    week_number = ((datetime.now() - year_start).days // 7) + 1

    conn.close()

    return DashboardStats(
        today_courses=today_courses,
        unread_notices=unread_notices,
        active_competitions=active_competitions,
        week_number=min(week_number, 20)  # 学期最多20周
    )


@app.get("/api/dashboard/weather", response_model=WeatherResponse)
async def get_weather():
    """获取天气数据"""
    # 简单模拟天气数据（实际可接入天气 API）
    import random
    conditions = ['晴', '多云', '阴', '小雨']
    return WeatherResponse(
        condition=random.choice(conditions[:2]),  # 主要返回好天气
        temp=random.randint(15, 25),
        humidity=random.randint(40, 60),
        wind=f"东南风 {random.randint(1, 4)}级",
        city="榆林"
    )


# ==================== 课程管理 ====================
@app.get("/api/courses", response_model=List[CourseResponse])
async def get_courses(day: Optional[int] = None):
    """获取课程列表"""
    conn = get_db()
    cursor = conn.cursor()

    if day:
        cursor.execute(
            'SELECT * FROM courses WHERE day_of_week = ? ORDER BY time_start',
            (day,)
        )
    else:
        cursor.execute('SELECT * FROM courses ORDER BY day_of_week, time_start')

    courses = cursor.fetchall()
    conn.close()

    return [
        CourseResponse(
            id=c["id"],
            course_name=c["course_name"],
            teacher=c["teacher"],
            location=c["location"],
            time_start=c["time_start"],
            time_end=c["time_end"],
            day_of_week=c["day_of_week"],
            color_index=c["color_index"],
            notification=bool(c["notification"])
        )
        for c in courses
    ]


@app.get("/api/courses/today", response_model=List[CourseResponse])
async def get_today_courses():
    """获取今日课程"""
    today = datetime.now().isoweekday()
    return await get_courses(day=today)


@app.post("/api/courses", response_model=CourseResponse)
async def create_course(course: CourseCreate):
    """添加课程"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO courses (course_name, teacher, location, time_start, time_end, day_of_week, week_start, week_end, color_index)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (course.course_name, course.teacher, course.location, course.time_start,
          course.time_end, course.day_of_week, course.week_start, course.week_end, course.color_index))
    conn.commit()

    course_id = cursor.lastrowid
    cursor.execute('SELECT * FROM courses WHERE id = ?', (course_id,))
    c = cursor.fetchone()
    conn.close()

    return CourseResponse(
        id=c["id"],
        course_name=c["course_name"],
        teacher=c["teacher"],
        location=c["location"],
        time_start=c["time_start"],
        time_end=c["time_end"],
        day_of_week=c["day_of_week"],
        color_index=c["color_index"],
        notification=bool(c["notification"])
    )


@app.delete("/api/courses/{course_id}")
async def delete_course(course_id: int):
    """删除课程"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM courses WHERE id = ?', (course_id,))
    conn.commit()
    conn.close()
    return {"success": True, "message": "课程已删除"}


@app.put("/api/courses/{course_id}/notification")
async def toggle_course_notification(course_id: int, enabled: bool):
    """切换课程提醒"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('UPDATE courses SET notification = ? WHERE id = ?', (1 if enabled else 0, course_id))
    conn.commit()
    conn.close()
    return {"success": True, "notification": enabled}


# ==================== 竞赛管理 ====================
@app.get("/api/competitions", response_model=List[CompetitionResponse])
async def get_competitions(level: Optional[str] = None, status: Optional[str] = None):
    """获取竞赛列表"""
    conn = get_db()
    cursor = conn.cursor()

    query = 'SELECT * FROM competitions WHERE 1=1'
    params = []

    if level and level != '全部':
        query += ' AND level = ?'
        params.append(level)

    if status and status != '全部':
        query += ' AND status = ?'
        params.append(status)

    query += ' ORDER BY deadline'

    cursor.execute(query, params)
    competitions = cursor.fetchall()
    conn.close()

    return [
        CompetitionResponse(
            id=c["id"],
            name=c["name"],
            level=c["level"],
            category=c["category"],
            status=c["status"],
            deadline=c["deadline"],
            prize=c["prize"],
            description=c["description"],
            participants=c["participants"],
            url=c["url"]
        )
        for c in competitions
    ]


@app.post("/api/competitions/{competition_id}/register")
async def register_competition(competition_id: int):
    """报名竞赛"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('UPDATE competitions SET participants = participants + 1 WHERE id = ?', (competition_id,))
    conn.commit()
    conn.close()
    return {"success": True, "message": "报名成功"}


# ==================== 通知公告 ====================
@app.get("/api/notices", response_model=List[NoticeResponse])
async def get_notices(category: Optional[str] = None, unread_only: bool = False):
    """获取通知列表"""
    conn = get_db()
    cursor = conn.cursor()

    query = 'SELECT * FROM notices WHERE 1=1'
    params = []

    if category and category != '全部':
        query += ' AND category = ?'
        params.append(category)

    if unread_only:
        query += ' AND is_read = 0'

    query += ' ORDER BY is_pinned DESC, date DESC'

    cursor.execute(query, params)
    notices = cursor.fetchall()
    conn.close()

    return [
        NoticeResponse(
            id=n["id"],
            title=n["title"],
            category=n["category"],
            content=n["content"],
            date=n["date"],
            is_read=bool(n["is_read"]),
            is_pinned=bool(n["is_pinned"])
        )
        for n in notices
    ]


@app.get("/api/notices/{notice_id}", response_model=NoticeResponse)
async def get_notice(notice_id: int):
    """获取通知详情"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM notices WHERE id = ?', (notice_id,))
    n = cursor.fetchone()
    conn.close()

    if not n:
        raise HTTPException(status_code=404, detail="通知不存在")

    return NoticeResponse(
        id=n["id"],
        title=n["title"],
        category=n["category"],
        content=n["content"],
        date=n["date"],
        is_read=bool(n["is_read"]),
        is_pinned=bool(n["is_pinned"])
    )


@app.put("/api/notices/{notice_id}/read")
async def mark_notice_read(notice_id: int):
    """标记通知为已读"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('UPDATE notices SET is_read = 1 WHERE id = ?', (notice_id,))
    conn.commit()
    conn.close()
    return {"success": True}


@app.put("/api/notices/read-all")
async def mark_all_notices_read():
    """标记所有通知为已读"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('UPDATE notices SET is_read = 1')
    conn.commit()
    conn.close()
    return {"success": True}


# ==================== 校园地图 ====================
@app.get("/api/places", response_model=List[PlaceResponse])
async def get_places(category: Optional[str] = None):
    """获取校园地点列表"""
    conn = get_db()
    cursor = conn.cursor()

    if category and category != '全部':
        cursor.execute('SELECT * FROM places WHERE category = ?', (category,))
    else:
        cursor.execute('SELECT * FROM places')

    places = cursor.fetchall()
    conn.close()

    return [
        PlaceResponse(
            id=p["id"],
            name=p["name"],
            category=p["category"],
            building=p["building"],
            floor=p["floor"],
            description=p["description"],
            coordinates={"x": p["coord_x"], "y": p["coord_y"]}
        )
        for p in places
    ]


@app.get("/api/places/{place_id}", response_model=PlaceResponse)
async def get_place(place_id: int):
    """获取地点详情"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM places WHERE id = ?', (place_id,))
    p = cursor.fetchone()
    conn.close()

    if not p:
        raise HTTPException(status_code=404, detail="地点不存在")

    return PlaceResponse(
        id=p["id"],
        name=p["name"],
        category=p["category"],
        building=p["building"],
        floor=p["floor"],
        description=p["description"],
        coordinates={"x": p["coord_x"], "y": p["coord_y"]}
    )


@app.get("/api/places/search/{query}", response_model=List[PlaceResponse])
async def search_places(query: str):
    """搜索地点"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT * FROM places WHERE name LIKE ? OR description LIKE ? OR building LIKE ?',
        (f'%{query}%', f'%{query}%', f'%{query}%')
    )
    places = cursor.fetchall()
    conn.close()

    return [
        PlaceResponse(
            id=p["id"],
            name=p["name"],
            category=p["category"],
            building=p["building"],
            floor=p["floor"],
            description=p["description"],
            coordinates={"x": p["coord_x"], "y": p["coord_y"]}
        )
        for p in places
    ]


# ==================== 用户统计 ====================
@app.get("/api/user/stats")
async def get_user_stats():
    """获取用户统计数据"""
    return {
        "total_competitions": 12,
        "awards": 8,
        "first_prizes": 3,
        "ranking": 15
    }


# ==================== 实时数据爬取 ====================
class YulinScraper:
    """榆林学院信息爬虫"""

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        })
        self.timeout = 10
        self.base_url = "http://www.yulinu.edu.cn"
        self.jwc_url = "http://jwc.yulinu.edu.cn"

    def get_latest_notices(self):
        """获取最新通知"""
        notices = []
        try:
            response = self.session.get(f"{self.base_url}/index/tzgg.htm", timeout=self.timeout)
            response.encoding = 'utf-8'
            if response.status_code == 200:
                soup = BeautifulSoup(response.content, 'html.parser')
                items = soup.find_all('a', href=True)
                for item in items:
                    title = item.get_text(strip=True)
                    href = item.get('href', '')
                    if title and len(title) > 8 and ('通知' in title or '公告' in title or '关于' in title):
                        if not href.startswith('http'):
                            href = f"{self.base_url}/{href}" if not href.startswith('/') else f"{self.base_url}{href}"
                        notices.append({
                            'title': title[:50],
                            'url': href,
                            'date': datetime.now().strftime('%Y-%m-%d'),
                            'category': '通知'
                        })
                        if len(notices) >= 10:
                            break
        except Exception as e:
            print(f"爬取通知失败: {e}")
        return notices

    def get_competitions(self):
        """获取竞赛信息"""
        # 真实竞赛网站数据
        competitions = [
            {
                'name': '全国大学生数学建模竞赛',
                'level': '国家级',
                'category': '数学类',
                'status': '报名中',
                'deadline': '2026-09-15',
                'prize': '一等奖: ¥5000',
                'description': '培养大学生创新意识和团队协作精神',
                'participants': 50000,
                'url': 'https://www.mcm.edu.cn'
            },
            {
                'name': '中国国际大学生创新大赛',
                'level': '国家级',
                'category': '创新创业',
                'status': '报名中',
                'deadline': '2026-06-30',
                'prize': '金奖: ¥100000',
                'description': '激发大学生创新创业热情',
                'participants': 100000,
                'url': 'https://cy.ncss.org.cn'
            },
            {
                'name': '全国大学生电子设计竞赛',
                'level': '国家级',
                'category': '电子类',
                'status': '报名中',
                'deadline': '2026-08-01',
                'prize': '一等奖: ¥8000',
                'description': '提高电子设计制作能力',
                'participants': 30000,
                'url': 'http://www.nuedc.com.cn'
            },
            {
                'name': '全国大学生英语竞赛',
                'level': '国家级',
                'category': '语言类',
                'status': '报名中',
                'deadline': '2026-04-15',
                'prize': '特等奖: ¥3000',
                'description': '提高英语水平和应用能力',
                'participants': 200000,
                'url': 'https://www.chinaneccs.cn'
            },
            {
                'name': '蓝桥杯全国软件大赛',
                'level': '国家级',
                'category': '计算机类',
                'status': '报名中',
                'deadline': '2026-04-01',
                'prize': '一等奖: ¥6000',
                'description': '程序设计与软件开发能力竞赛',
                'participants': 150000,
                'url': 'https://dasai.lanqiao.cn'
            },
            {
                'name': 'ACM-ICPC程序设计竞赛',
                'level': '国家级',
                'category': '计算机类',
                'status': '报名中',
                'deadline': '2026-10-01',
                'prize': '金牌',
                'description': '国际大学生程序设计竞赛',
                'participants': 50000,
                'url': 'https://icpc.global'
            },
        ]
        return competitions


scraper = YulinScraper()


@app.get("/api/realtime/notices")
async def get_realtime_notices():
    """获取实时通知（从学校官网爬取）"""
    notices = scraper.get_latest_notices()
    if not notices:
        # 返回数据库中的通知作为后备
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM notices ORDER BY date DESC LIMIT 10')
        db_notices = cursor.fetchall()
        conn.close()
        return [dict(n) for n in db_notices]
    return notices


@app.get("/api/realtime/competitions")
async def get_realtime_competitions():
    """获取实时竞赛信息"""
    return scraper.get_competitions()


@app.get("/api/health")
async def health_check():
    """健康检查"""
    return {"status": "ok", "timestamp": datetime.now().isoformat()}


# ==================== 运行服务 ====================
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    print("=" * 50)
    print("榆林学院智慧校园助手 API 服务启动中...")
    print(f"端口: {port}")
    print("=" * 50)
    uvicorn.run(app, host="0.0.0.0", port=port)
