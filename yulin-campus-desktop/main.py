# -*- coding: utf-8 -*-

import sys
from PyQt5.QtWidgets import (
    QApplication,
    QMainWindow,
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QStackedWidget,
    QLabel,
    QPushButton,
    QLineEdit,
    QScrollArea,
    QFrame,
    QCheckBox,
    QComboBox,
    QListWidget,
    QListWidgetItem,
    QDialog,
    QFormLayout,
    QMessageBox,
)
from PyQt5.QtCore import Qt, QSize, QTimer
from PyQt5.QtGui import QFont, QColor, QPalette, QLinearGradient, QPainter, QBrush, QPen

# 设计风格常量
THEME_COLOR = "#A80000"
THEME_COLOR_DARK = "#8B0000"
THEME_COLOR_LIGHT = "#C41E3A"
PAPER = "#faf8f5"
PAPER_DARK = "#f0ebe3"
INK = "#1a1a1a"
GOLD = "#c9a227"


class StyledButton(QPushButton):
    """现代化风格按钮"""

    def __init__(self, text, primary=True, parent=None):
        super().__init__(text, parent)
        self.primary = primary
        self.setFixedHeight(48)
        self.setFont(QFont("Microsoft YaHei", 10))
        self.setCursor(Qt.PointingHandCursor)
        self.update_style()

    def update_style(self):
        if self.primary:
            self.setStyleSheet(f"""
                QPushButton {{
                    background-color: {THEME_COLOR};
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-weight: bold;
                    font-size: 14px;
                }}
                QPushButton:hover {{
                    background-color: {THEME_COLOR_DARK};
                }}
                QPushButton:pressed {{
                    background-color: #700000;
                }}
            """)
        else:
            self.setStyleSheet(f"""
                QPushButton {{
                    background-color: {PAPER_DARK};
                    color: {INK};
                    border: none;
                    border-radius: 12px;
                    font-size: 14px;
                }}
                QPushButton:hover {{
                    background-color: #e0dcd3;
                }}
            """)


class CardWidget(QFrame):
    """卡片组件"""

    def __init__(self, parent=None):
        super().__init__(parent)
        self.setFrameStyle(QFrame.NoFrame)
        self.setStyleSheet(f"""
            QFrame {{
                background-color: white;
                border-radius: 16px;
            }}
        """)
        self.setContentsMargins(16, 16, 16, 16)


class ModernLineEdit(QLineEdit):
    """现代化输入框"""

    def __init__(self, placeholder="", parent=None):
        super().__init__(parent)
        self.setPlaceholderText(placeholder)
        self.setFixedHeight(52)
        self.setFont(QFont("Microsoft YaHei", 10))
        self.setStyleSheet(f"""
            QLineEdit {{
                background-color: {PAPER_DARK};
                border: none;
                border-radius: 12px;
                padding: 0 16px;
                color: {INK};
                font-size: 14px;
            }}
            QLineEdit:focus {{
                border: 2px solid {THEME_COLOR};
            }}
            QLineEdit::placeholder {{
                color: #999;
            }}
        """)


class LoginWindow(QMainWindow):
    """登录窗口"""

    def __init__(self):
        super().__init__()
        self.init_ui()

    def init_ui(self):
        self.setWindowTitle("榆林学院智慧校园助手")
        self.setFixedSize(420, 600)
        self.setWindowFlags(Qt.FramelessWindowHint)
        self.center()

        # 主容器
        central_widget = QWidget()
        self.setCentralWidget(central_widget)
        layout = QVBoxLayout(central_widget)
        layout.setContentsMargins(0, 0, 0, 0)

        # 背景
        self.setStyleSheet(f"""
            QMainWindow {{
                background-color: {PAPER};
            }}
        """)

        # 标题区域
        title_area = QWidget()
        title_area.setFixedHeight(200)
        title_layout = QVBoxLayout(title_area)
        title_layout.setAlignment(Qt.AlignCenter)

        # Logo
        logo = QLabel("榆")
        logo.setFixedSize(80, 80)
        logo.setAlignment(Qt.AlignCenter)
        logo.setStyleSheet(f"""
            QLabel {{
                background-color: {THEME_COLOR};
                color: white;
                border-radius: 20px;
                font-size: 36px;
                font-weight: bold;
            }}
        """)

        # 标题文字
        title_label = QLabel("榆林学院")
        title_label.setFont(QFont("Microsoft YaHei", 24, QFont.Bold))
        title_label.setStyleSheet(f"color: {INK};")

        subtitle = QLabel("智慧校园助手")
        subtitle.setFont(QFont("Microsoft YaHei", 12))
        subtitle.setStyleSheet(f"color: #666;")

        title_layout.addWidget(logo)
        title_layout.addWidget(title_label)
        title_layout.addWidget(subtitle)

        # 登录表单
        form_card = CardWidget()
        form_layout = QVBoxLayout(form_card)
        form_layout.setSpacing(16)

        self.username_input = ModernLineEdit("请输入学号")
        self.password_input = ModernLineEdit("请输入密码")
        self.password_input.setEchoMode(QLineEdit.Password)

        self.error_label = QLabel()
        self.error_label.setStyleSheet(
            "color: #e53935; font-size: 13px; min-height: 20px;"
        )
        self.error_label.setVisible(False)

        login_btn = StyledButton("登 录", primary=True)
        login_btn.clicked.connect(self.do_login)

        form_layout.addWidget(self.username_input)
        form_layout.addWidget(self.password_input)
        form_layout.addWidget(self.error_label)
        form_layout.addWidget(login_btn)

        # 底部信息
        footer = QLabel("默认账号: student / 123456")
        footer.setAlignment(Qt.AlignCenter)
        footer.setStyleSheet("color: #999; font-size: 12px; padding: 20px;")

        # 组装
        layout.addWidget(title_area)
        layout.addWidget(form_card)
        layout.addStretch()
        layout.addWidget(footer)

        # 默认填充
        self.username_input.setText("student")
        self.password_input.setText("123456")

    def center(self):
        from PyQt5.QtWidgets import QDesktopWidget

        screen = QDesktopWidget().screenGeometry()
        self.move(
            (screen.width() - self.width()) // 2, (screen.height() - self.height()) // 2
        )

    def do_login(self):
        username = self.username_input.text()
        password = self.password_input.text()

        if username == "student" and password == "123456":
            self.main_window = MainWindow(username)
            self.main_window.show()
            self.close()
        else:
            self.error_label.setText("用户名或密码错误")
            self.error_label.setVisible(True)


class MainWindow(QMainWindow):
    """主窗口"""

    def __init__(self, username):
        super().__init__()
        self.username = username
        self.current_page = 0
        self.init_ui()

    def init_ui(self):
        self.setWindowTitle("榆林学院智慧校园助手")
        self.setMinimumSize(1000, 700)
        self.center()

        # 中央部件
        central = QWidget()
        self.setCentralWidget(central)
        main_layout = QHBoxLayout(central)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)

        # 左侧导航
        nav_widget = self.create_nav()
        main_layout.addWidget(nav_widget)

        # 右侧内容
        self.content_stack = QStackedWidget()
        self.content_stack.addWidget(HomePage())
        self.content_stack.addWidget(SchedulePage())
        self.content_stack.addWidget(NewsPage())
        self.content_stack.addWidget(MapPage())
        self.content_stack.addWidget(ProfilePage(self.username, self))

        main_layout.addWidget(self.content_stack)

        self.setStyleSheet(f"""
            QMainWindow {{
                background-color: {PAPER};
            }}
        """)

    def create_nav(self):
        nav = QWidget()
        nav.setFixedWidth(220)
        nav.setStyleSheet(f"""
            QWidget {{
                background-color: {INK};
            }}
        """)

        layout = QVBoxLayout(nav)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.setSpacing(0)

        # Logo区域
        logo_area = QWidget()
        logo_area.setFixedHeight(80)
        logo_layout = QHBoxLayout(logo_area)
        logo_layout.setContentsMargins(20, 0, 0, 0)

        logo = QLabel("榆")
        logo.setFixedSize(40, 40)
        logo.setAlignment(Qt.AlignCenter)
        logo.setStyleSheet(f"""
            QLabel {{
                background-color: {THEME_COLOR};
                color: white;
                border-radius: 10px;
                font-size: 20px;
                font-weight: bold;
            }}
        """)

        logo_text = QLabel("智慧校园")
        logo_text.setStyleSheet("color: white; font-size: 18px; font-weight: bold;")

        logo_layout.addWidget(logo)
        logo_layout.addWidget(logo_text)

        # 导航按钮
        nav_items = [
            ("首页", "🏠"),
            ("课表", "📚"),
            ("资讯", "📰"),
            ("地图", "🗺️"),
            ("我的", "👤"),
        ]

        self.nav_buttons = []

        for i, (text, icon) in enumerate(nav_items):
            btn = QPushButton(f"  {icon}  {text}")
            btn.setFixedHeight(56)
            btn.setFont(QFont("Microsoft YaHei", 11))
            btn.setCursor(Qt.PointingHandCursor)
            btn.setStyleSheet("""
                QPushButton {
                    background-color: transparent;
                    color: rgba(255, 255, 255, 0.7);
                    border: none;
                    text-align: left;
                    padding-left: 20px;
                    border-radius: 0;
                }
                QPushButton:hover {
                    background-color: rgba(255, 255, 255, 0.1);
                    color: white;
                }
            """)
            btn.clicked.connect(lambda checked, idx=i: self.switch_page(idx))
            self.nav_buttons.append(btn)
            layout.addWidget(btn)

        layout.addWidget(logo_area)

        # 默认选中首页
        self.nav_buttons[0].setStyleSheet("""
            QPushButton {
                background-color: rgba(255, 255, 255, 0.1);
                color: white;
                border: none;
                text-align: left;
                padding-left: 20px;
                border-left: 3px solid #c9a227;
            }
        """)

        layout.addStretch()

        return nav

    def switch_page(self, index):
        self.content_stack.setCurrentIndex(index)

        # 更新导航样式
        for i, btn in enumerate(self.nav_buttons):
            if i == index:
                btn.setStyleSheet("""
                    QPushButton {
                        background-color: rgba(255, 255, 255, 0.1);
                        color: white;
                        border: none;
                        text-align: left;
                        padding-left: 20px;
                        border-left: 3px solid #c9a227;
                    }
                """)
            else:
                btn.setStyleSheet("""
                    QPushButton {
                        background-color: transparent;
                        color: rgba(255, 255, 255, 0.7);
                        border: none;
                        text-align: left;
                        padding-left: 20px;
                        border-radius: 0;
                    }
                """)

    def center(self):
        from PyQt5.QtWidgets import QDesktopWidget

        screen = QDesktopWidget().screenGeometry()
        self.move(
            (screen.width() - self.width()) // 2, (screen.height() - self.height()) // 2
        )


class HomePage(QWidget):
    """首页"""

    def __init__(self):
        super().__init__()
        self.init_ui()

    def init_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(30, 30, 30, 30)
        layout.setSpacing(20)

        # 欢迎卡片
        welcome_card = QWidget()
        welcome_card.setFixedHeight(140)
        welcome_card.setStyleSheet(f"""
            QWidget {{
                background: qlineargradient(x1:0, y1:0, x2:1, y2:1,
                    stop:0 {INK}, stop:1 #333);
                border-radius: 20px;
            }}
        """)

        welcome_layout = QVBoxLayout(welcome_card)
        welcome_layout.setContentsMargins(28, 24, 28, 24)

        welcome_title = QLabel("欢迎回来！")
        welcome_title.setFont(QFont("Microsoft YaHei", 26, QFont.Bold))
        welcome_title.setStyleSheet("color: white;")

        welcome_sub = QLabel("今天有 3 节课")
        welcome_sub.setFont(QFont("Microsoft YaHei", 14))
        welcome_sub.setStyleSheet("color: rgba(255,255,255,0.8);")

        welcome_layout.addWidget(welcome_title)
        welcome_layout.addWidget(welcome_sub)

        layout.addWidget(welcome_card)

        # 统计行
        stats_layout = QHBoxLayout()
        stats_layout.setSpacing(16)

        # 课程统计
        stat_card1 = CardWidget()
        stat_layout1 = QVBoxLayout(stat_card1)
        stat_layout1.setAlignment(Qt.AlignCenter)

        stat_num1 = QLabel("12")
        stat_num1.setFont(QFont("Microsoft YaHei", 32, QFont.Bold))
        stat_num1.setStyleSheet(f"color: {THEME_COLOR};")

        stat_text1 = QLabel("本周课程")
        stat_text1.setStyleSheet("color: #666; font-size: 13px;")

        stat_layout1.addWidget(stat_num1)
        stat_layout1.addWidget(stat_text1)

        # 通知统计
        stat_card2 = CardWidget()
        stat_layout2 = QVBoxLayout(stat_card2)
        stat_layout2.setAlignment(Qt.AlignCenter)

        stat_num2 = QLabel("8")
        stat_num2.setFont(QFont("Microsoft YaHei", 32, QFont.Bold))
        stat_num2.setStyleSheet(f"color: {GOLD};")

        stat_text2 = QLabel("未读通知")
        stat_text2.setStyleSheet("color: #666; font-size: 13px;")

        stat_layout2.addWidget(stat_num2)
        stat_layout2.addWidget(stat_text2)

        stats_layout.addWidget(stat_card1)
        stats_layout.addWidget(stat_card2)
        layout.addLayout(stats_layout)

        # 快捷功能
        func_card = CardWidget()
        func_layout = QVBoxLayout(func_card)

        func_title = QLabel("快捷功能")
        func_title.setFont(QFont("Microsoft YaHei", 16, QFont.Bold))
        func_title.setStyleSheet(f"color: {INK}; margin-bottom: 16px;")

        func_layout.addWidget(func_title)

        # 功能网格
        func_grid = QHBoxLayout()
        func_grid.setSpacing(12)

        funcs = [
            ("📚", "查课表"),
            ("📰", "看资讯"),
            ("🗺️", "校园地图"),
            ("🏆", "竞赛"),
        ]

        for icon, text in funcs:
            func_item = QWidget()
            func_item_layout = QVBoxLayout(func_item)
            func_item_layout.setAlignment(Qt.AlignCenter)
            func_item_layout.setSpacing(8)

            func_icon = QLabel(icon)
            func_icon.setFixedSize(52, 52)
            func_icon.setAlignment(Qt.AlignCenter)
            func_icon.setStyleSheet(f"""
                QLabel {{
                    background-color: {PAPER_DARK};
                    border-radius: 14px;
                    font-size: 24px;
                }}
            """)

            func_label = QLabel(text)
            func_label.setStyleSheet("color: #666; font-size: 12px;")

            func_item_layout.addWidget(func_icon)
            func_item_layout.addWidget(func_label)

            func_grid.addWidget(func_item)

        func_layout.addLayout(func_grid)
        layout.addWidget(func_card)

        # 最新通知
        notice_card = CardWidget()
        notice_layout = QVBoxLayout(notice_card)

        notice_title = QLabel("最新通知")
        notice_title.setFont(QFont("Microsoft YaHei", 16, QFont.Bold))
        notice_title.setStyleSheet(f"color: {INK}; margin-bottom: 8px;")

        notice_layout.addWidget(notice_title)

        notices = [
            "• 2024年春季学期选课通知",
            "• 图书馆新增电子资源",
            "• 关于开展创新创业大赛的通知",
        ]

        for notice in notices:
            notice_item = QLabel(notice)
            notice_item.setStyleSheet("color: #555; font-size: 14px; padding: 8px 0;")
            notice_layout.addWidget(notice_item)

        layout.addWidget(notice_card)
        layout.addStretch()


class SchedulePage(QWidget):
    """课表页面"""

    def __init__(self):
        super().__init__()
        self.init_ui()

    def init_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(30, 30, 30, 30)
        layout.setSpacing(20)

        # 标题
        title = QLabel("我的课表")
        title.setFont(QFont("Microsoft YaHei", 22, QFont.Bold))
        title.setStyleSheet(f"color: {INK};")

        layout.addWidget(title)

        # 星期选择
        days_layout = QHBoxLayout()
        days_layout.setSpacing(10)

        days = ["周一", "周二", "周三", "周四", "周五"]
        for i, day in enumerate(days):
            btn = QPushButton(day)
            btn.setFixedHeight(44)
            btn.setFont(QFont("Microsoft YaHei", 11))
            btn.setCursor(Qt.PointingHandCursor)

            if i == 0:
                btn.setStyleSheet(f"""
                    QPushButton {{
                        background-color: {THEME_COLOR};
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: bold;
                    }}
                """)
            else:
                btn.setStyleSheet(f"""
                    QPushButton {{
                        background-color: {PAPER_DARK};
                        color: #666;
                        border: none;
                        border-radius: 12px;
                    }}
                    QPushButton:hover {{
                        background-color: #e0dcd3;
                    }}
                """)

            days_layout.addWidget(btn)

        layout.addLayout(days_layout)

        # 课程列表
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setStyleSheet("border: none;")

        course_list = QWidget()
        course_layout = QVBoxLayout(course_list)
        course_layout.setSpacing(12)

        courses = [
            ("08:00", "09:40", "数据结构", "张教授 | 教学楼A301", THEME_COLOR),
            ("10:00", "11:40", "操作系统", "李老师 | 实验楼B205", GOLD),
            ("14:00", "15:40", "计算机网络", "王教授 | 教学楼B402", THEME_COLOR),
            ("16:00", "17:40", "数据库原理", "刘老师 | 实验楼A101", "#2E7D32"),
        ]

        for start, end, name, info, color in courses:
            course_card = self.create_course_card(start, end, name, info, color)
            course_layout.addWidget(course_card)

        scroll.setWidget(course_list)
        layout.addWidget(scroll)

    def create_course_card(self, start, end, name, info, color):
        card = CardWidget()

        layout = QHBoxLayout(card)
        layout.setSpacing(16)

        # 时间条
        time_widget = QWidget()
        time_widget.setFixedWidth(60)
        time_layout = QVBoxLayout(time_widget)
        time_layout.setAlignment(Qt.AlignCenter)
        time_layout.setSpacing(2)

        time_start = QLabel(start)
        time_start.setFont(QFont("Microsoft YaHei", 11, QFont.Bold))
        time_start.setStyleSheet(f"color: white;")

        time_end = QLabel(end)
        time_end.setFont(QFont("Microsoft YaHei", 10))
        time_end.setStyleSheet("color: rgba(255,255,255,0.8);")

        time_widget.setStyleSheet(f"""
            QWidget {{
                background-color: {color};
                border-radius: 10px;
            }}
        """)

        time_layout.addWidget(time_start)
        time_layout.addWidget(time_end)

        # 课程信息
        info_layout = QVBoxLayout()
        info_layout.setSpacing(4)

        course_name = QLabel(name)
        course_name.setFont(QFont("Microsoft YaHei", 15, QFont.Bold))
        course_name.setStyleSheet(f"color: {INK};")

        course_info = QLabel(info)
        course_info.setFont(QFont("Microsoft YaHei", 12))
        course_info.setStyleSheet("color: #666;")

        info_layout.addWidget(course_name)
        info_layout.addWidget(course_info)

        layout.addWidget(time_widget)
        layout.addLayout(info_layout)

        return card


class NewsPage(QWidget):
    """资讯页面"""

    def __init__(self):
        super().__init__()
        self.init_ui()

    def init_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(30, 30, 30, 30)
        layout.setSpacing(20)

        # 标题
        title = QLabel("资讯中心")
        title.setFont(QFont("Microsoft YaHei", 22, QFont.Bold))
        title.setStyleSheet(f"color: {INK};")

        layout.addWidget(title)

        # 资讯列表
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setStyleSheet("border: none;")

        news_list = QWidget()
        news_layout = QVBoxLayout(news_list)
        news_layout.setSpacing(12)

        news_items = [
            ("榆林学院举办2024年春季运动会", "校园活动", "2024-03-15"),
            ("关于开展2024年大学生创新创业大赛的通知", "竞赛通知", "2024-03-14"),
            ("图书馆新增电子资源数据库的通知", "资源动态", "2024-03-13"),
            ("2024年春季学期选课通知", "教务信息", "2024-03-12"),
            ("关于举办就业招聘会的公告", "就业信息", "2024-03-11"),
        ]

        for title_text, category, date in news_items:
            news_card = self.create_news_card(title_text, category, date)
            news_layout.addWidget(news_card)

        scroll.setWidget(news_list)
        layout.addWidget(scroll)

    def create_news_card(self, title_text, category, date):
        card = CardWidget()

        layout = QVBoxLayout(card)
        layout.setSpacing(10)

        title = QLabel(title_text)
        title.setFont(QFont("Microsoft YaHei", 14))
        title.setStyleSheet(f"color: {INK};")
        title.setWordWrap(True)

        meta_layout = QHBoxLayout()

        # 分类标签
        category_label = QLabel(category)
        category_label.setFixedHeight(24)
        category_label.setFixedWidth(60)
        category_label.setAlignment(Qt.AlignCenter)
        category_label.setStyleSheet(f"""
            QLabel {{
                background-color: {THEME_COLOR};
                color: white;
                border-radius: 12px;
                font-size: 11px;
            }}
        """)

        date_label = QLabel(date)
        date_label.setStyleSheet("color: #999; font-size: 12px;")

        meta_layout.addWidget(category_label)
        meta_layout.addStretch()
        meta_layout.addWidget(date_label)

        layout.addWidget(title)
        layout.addLayout(meta_layout)

        return card


class MapPage(QWidget):
    """地图页面"""

    def __init__(self):
        super().__init__()
        self.init_ui()

    def init_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(30, 30, 30, 30)
        layout.setSpacing(20)

        # 标题
        title = QLabel("校园地图")
        title.setFont(QFont("Microsoft YaHei", 22, QFont.Bold))
        title.setStyleSheet(f"color: {INK};")

        layout.addWidget(title)

        # 地图预览
        map_card = CardWidget()
        map_layout = QVBoxLayout(map_card)

        map_label = QLabel("🗺️")
        map_label.setAlignment(Qt.AlignCenter)
        map_label.setMinimumHeight(200)
        map_label.setStyleSheet("font-size: 64px;")

        map_text = QLabel("榆林学院 · 陕西省榆林市")
        map_text.setAlignment(Qt.AlignCenter)
        map_text.setStyleSheet("color: #999; font-size: 14px;")

        map_layout.addWidget(map_label)
        map_layout.addWidget(map_text)

        layout.addWidget(map_card)

        # 热门地点
        places_card = CardWidget()
        places_layout = QVBoxLayout(places_card)

        places_title = QLabel("热门地点")
        places_title.setFont(QFont("Microsoft YaHei", 16, QFont.Bold))
        places_title.setStyleSheet(f"color: {INK}; margin-bottom: 16px;")

        places_layout.addWidget(places_title)

        # 地点网格
        places_grid = QHBoxLayout()
        places_grid.setSpacing(12)

        places = [
            ("🏫", "教学楼A", "主要教学楼"),
            ("📚", "图书馆", "自习阅览"),
            ("🏀", "体育馆", "运动健身"),
            ("🍚", "食堂", "餐饮服务"),
        ]

        for icon, name, desc in places:
            place_item = QWidget()
            place_layout = QVBoxLayout(place_item)
            place_layout.setAlignment(Qt.AlignCenter)
            place_layout.setSpacing(6)

            place_icon = QLabel(icon)
            place_icon.setFixedSize(50, 50)
            place_icon.setAlignment(Qt.AlignCenter)
            place_icon.setStyleSheet(f"""
                QLabel {{
                    background-color: {PAPER_DARK};
                    border-radius: 14px;
                    font-size: 22px;
                }}
            """)

            place_name = QLabel(name)
            place_name.setFont(QFont("Microsoft YaHei", 12, QFont.Bold))
            place_name.setStyleSheet(f"color: {INK};")

            place_desc = QLabel(desc)
            place_desc.setStyleSheet("color: #999; font-size: 11px;")

            place_layout.addWidget(place_icon)
            place_layout.addWidget(place_name)
            place_layout.addWidget(place_desc)

            places_grid.addWidget(place_item)

        places_layout.addLayout(places_grid)

        layout.addWidget(places_card)
        layout.addStretch()


class ProfilePage(QWidget):
    """个人中心页面"""

    def __init__(self, username, main_window):
        super().__init__()
        self.username = username
        self.main_window = main_window
        self.init_ui()

    def init_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(30, 30, 30, 30)
        layout.setSpacing(20)

        # 标题
        title = QLabel("个人中心")
        title.setFont(QFont("Microsoft YaHei", 22, QFont.Bold))
        title.setStyleSheet(f"color: {INK};")

        layout.addWidget(title)

        # 头像区域
        avatar_card = CardWidget()
        avatar_layout = QVBoxLayout(avatar_card)
        avatar_layout.setAlignment(Qt.AlignCenter)
        avatar_layout.setSpacing(12)

        avatar = QLabel(self.username[0].upper())
        avatar.setFixedSize(80, 80)
        avatar.setAlignment(Qt.AlignCenter)
        avatar.setStyleSheet(f"""
            QLabel {{
                background-color: {THEME_COLOR};
                color: white;
                border-radius: 40px;
                font-size: 32px;
                font-weight: bold;
            }}
        """)

        user_name = QLabel("学生用户")
        user_name.setFont(QFont("Microsoft YaHei", 18, QFont.Bold))
        user_name.setStyleSheet(f"color: {INK};")

        user_id = QLabel(f"学号: {self.username}")
        user_id.setStyleSheet("color: #666; font-size: 14px;")

        avatar_layout.addWidget(avatar)
        avatar_layout.addWidget(user_name)
        avatar_layout.addWidget(user_id)

        layout.addWidget(avatar_card)

        # 设置项
        settings_card = CardWidget()
        settings_layout = QVBoxLayout(settings_card)

        settings_title = QLabel("设置")
        settings_title.setFont(QFont("Microsoft YaHei", 16, QFont.Bold))
        settings_title.setStyleSheet(f"color: {INK}; margin-bottom: 12px;")

        settings_layout.addWidget(settings_title)

        # 开关项
        settings = [
            ("课前提醒", True),
            ("资讯通知", True),
            ("竞赛提醒", False),
        ]

        for text, checked in settings:
            item = QWidget()
            item_layout = QHBoxLayout(item)

            label = QLabel(text)
            label.setFont(QFont("Microsoft YaHei", 13))
            label.setStyleSheet(f"color: {INK};")

            switch = QCheckBox()
            switch.setChecked(checked)
            switch.setStyleSheet(f"""
                QCheckBox {{
                    spacing: 8px;
                }}
                QCheckBox::indicator {{
                    width: 48px;
                    height: 26px;
                    border-radius: 13px;
                    background-color: #ddd;
                }}
                QCheckBox::indicator:checked {{
                    background-color: {THEME_COLOR};
                }}
                QCheckBox::indicator:unchecked {{
                    background-color: #ddd;
                }}
            """)

            item_layout.addWidget(label)
            item_layout.addStretch()
            item_layout.addWidget(switch)

            settings_layout.addWidget(item)

        layout.addWidget(settings_card)

        # 关于
        about_card = CardWidget()
        about_layout = QVBoxLayout(about_card)

        about_title = QLabel("关于")
        about_title.setFont(QFont("Microsoft YaHei", 16, QFont.Bold))
        about_title.setStyleSheet(f"color: {INK}; margin-bottom: 8px;")

        about_text = QLabel("榆林学院智慧校园助手 v1.0.0\n基于 Python + PyQt5 构建")
        about_text.setStyleSheet("color: #666; font-size: 13px; line-height: 1.8;")

        about_layout.addWidget(about_title)
        about_layout.addWidget(about_text)

        layout.addWidget(about_card)

        # 退出按钮
        logout_btn = StyledButton("退出登录", primary=False)
        logout_btn.setStyleSheet(f"""
            QPushButton {{
                background-color: rgba(229, 57, 53, 0.1);
                color: #e53935;
                border: none;
                border-radius: 12px;
                font-weight: bold;
                font-size: 15px;
            }}
            QPushButton:hover {{
                background-color: rgba(229, 57, 53, 0.2);
            }}
        """)
        logout_btn.clicked.connect(self.logout)

        layout.addWidget(logout_btn)
        layout.addStretch()

    def logout(self):
        reply = QMessageBox.question(
            self, "确认退出", "确定要退出登录吗？", QMessageBox.Yes | QMessageBox.No
        )
        if reply == QMessageBox.Yes:
            self.main_window.close()
            login = LoginWindow()
            login.show()


def main():
    app = QApplication(sys.argv)
    app.setFont(QFont("Microsoft YaHei", 10))

    # 设置应用样式
    app.setStyle("Fusion")

    window = LoginWindow()
    window.show()

    sys.exit(app.exec_())


if __name__ == "__main__":
    main()
