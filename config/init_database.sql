-- 政务服务平台数据库初始化脚本
CREATE DATABASE IF NOT EXISTS zkd_gov_service DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
USE zkd_gov_service;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(20) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    real_name VARCHAR(50) DEFAULT '',
    id_card VARCHAR(18) DEFAULT '',
    user_type ENUM('resident','enterprise','individual') DEFAULT 'resident',
    village VARCHAR(100) DEFAULT '',
    status TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 角色表
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL,
    description TEXT,
    permissions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 工作人员表
CREATE TABLE IF NOT EXISTS staff (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    real_name VARCHAR(50) NOT NULL,
    department VARCHAR(100) DEFAULT '',
    position VARCHAR(100) DEFAULT '',
    phone VARCHAR(20) DEFAULT '',
    email VARCHAR(100) DEFAULT '',
    role_id INT DEFAULT 2,
    status TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 政务事项表
CREATE TABLE IF NOT EXISTS service_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    item_type ENUM('personal','enterprise','livelihood') NOT NULL,
    category VARCHAR(50) DEFAULT '',
    description TEXT,
    conditions TEXT,
    materials TEXT,
    process TEXT,
    time_limit VARCHAR(100) DEFAULT '',
    department VARCHAR(100) DEFAULT '',
    status TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 政策表
CREATE TABLE IF NOT EXISTS policies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category ENUM('agriculture','tourism','business','livelihood','other') DEFAULT 'other',
    summary TEXT,
    content LONGTEXT,
    department VARCHAR(100) DEFAULT '',
    publish_date DATE,
    views INT DEFAULT 0,
    status TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 工单表
CREATE TABLE IF NOT EXISTS service_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    user_id INT,
    item_id INT,
    item_name VARCHAR(255),
    materials TEXT,
    status ENUM('pending','processing','completed','rejected','cancelled') DEFAULT 'pending',
    staff_id INT,
    submit_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    process_time TIMESTAMP NULL,
    complete_time TIMESTAMP NULL,
    estimated_time VARCHAR(100),
    remark TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (item_id) REFERENCES service_items(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 反馈表
CREATE TABLE IF NOT EXISTS feedbacks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    feedback_type ENUM('consultation','suggestion','complaint','praise') DEFAULT 'consultation',
    content TEXT,
    contact_name VARCHAR(50) DEFAULT '',
    contact_phone VARCHAR(20) DEFAULT '',
    status ENUM('pending','processing','completed') DEFAULT 'pending',
    reply TEXT,
    reply_time TIMESTAMP NULL,
    staff_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 预约表
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    appointment_number VARCHAR(50),
    service_type VARCHAR(100),
    appointment_date DATE,
    appointment_time VARCHAR(20),
    status ENUM('pending','confirmed','completed','cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 评价表
CREATE TABLE IF NOT EXISTS evaluations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    order_id INT,
    efficiency_score INT DEFAULT 0,
    attitude_score INT DEFAULT 0,
    overall_score INT DEFAULT 0,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 公告表
CREATE TABLE IF NOT EXISTS notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    status TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 系统设置表
CREATE TABLE IF NOT EXISTS system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 系统日志表
CREATE TABLE IF NOT EXISTS system_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT,
    action VARCHAR(50),
    detail TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 短信验证码表
CREATE TABLE IF NOT EXISTS sms_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(20) NOT NULL,
    code VARCHAR(10) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used TINYINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==================== 初始数据 ====================

-- 插入默认角色
INSERT IGNORE INTO roles (id, role_name, description, permissions) VALUES
(1, '超级管理员', '拥有所有权限', 'users,services,policies,orders,feedback,staff,statistics,settings'),
(2, '普通管理员', '日常管理权限', 'orders,feedback,statistics'),
(3, '审批人员', '工单审批权限', 'orders');

-- 插入管理员账号（密码: admin123 的MD5）
INSERT IGNORE INTO staff (id, username, password, real_name, department, position, phone, role_id, status) VALUES
(1, 'admin', MD5('admin123'), '系统管理员', '信息中心', '主任', '010-88888888', 1, 1),
(2, 'zhangsan', MD5('123456'), '张三', '民政办', '科员', '13800138001', 2, 1),
(3, 'lisi', MD5('123456'), '李四', '农业农村办', '科员', '13800138002', 2, 1);

-- 插入测试用户（密码: 123456 的MD5）
INSERT IGNORE INTO users (id, phone, password, real_name, id_card, user_type, village, status) VALUES
(1, '13900001111', MD5('123456'), '王大明', '110111199001011234', 'resident', '周口店村', 1),
(2, '13900002222', MD5('123456'), '李小红', '110111199502022345', 'resident', '黄山店村', 1),
(3, '13900003333', MD5('123456'), '赵企业', '110111198803033456', 'enterprise', '周口店镇', 1);

-- 插入政务事项
INSERT IGNORE INTO service_items (id, item_name, item_type, description, conditions, materials, process, time_limit, department, status) VALUES
(1, '居民户口迁移', 'personal', '办理居民户口迁入迁出手续', '具有合法固定住所或稳定职业', '身份证原件及复印件\n户口簿原件\n迁移证明\n房产证或租房合同', '1.提交申请材料\n2.派出所审核\n3.上级审批\n4.办理迁移', '15个工作日', '派出所', 1),
(2, '低保申请', 'personal', '城乡居民最低生活保障申请', '家庭人均收入低于当地最低生活保障标准', '申请书\n身份证复印件\n户口簿复印件\n收入证明\n家庭财产证明', '1.提交申请\n2.入户调查\n3.民主评议\n4.审核审批\n5.公示', '30个工作日', '民政办', 1),
(3, '涉农补贴申请', 'personal', '种粮补贴、农机购置补贴等涉农补贴申请', '具有农业户籍，从事农业生产经营', '身份证复印件\n土地承包经营权证\n种植面积证明\n银行卡复印件', '1.提交申请材料\n2.村级审核\n3.镇级复核\n4.公示\n5.发放补贴', '20个工作日', '农业农村办', 1),
(4, '营业执照办理', 'enterprise', '个体工商户或企业营业执照的申请办理', '具有完全民事行为能力，有固定经营场所', '身份证原件及复印件\n经营场所证明\n经营范围说明\n照片', '1.名称预核准\n2.提交申请材料\n3.工商审核\n4.领取执照', '5个工作日', '市场监管所', 1),
(5, '食品经营许可证', 'enterprise', '食品经营许可证的申请和续期', '具有与经营规模相适应的经营场所和设备', '申请书\n营业执照复印件\n食品安全管理制度\n健康证明\n场所平面图', '1.提交申请\n2.现场核查\n3.审核审批\n4.发证', '10个工作日', '市场监管所', 1),
(6, '养老保险办理', 'livelihood', '城乡居民养老保险的参保登记', '年满16周岁的城乡居民', '身份证原件及复印件\n户口簿原件\n近期照片\n银行卡', '1.提交参保材料\n2.审核信息\n3.确认缴费档次\n4.完成参保', '7个工作日', '社保中心', 1),
(7, '医疗保险报销', 'livelihood', '基本医疗保险费用报销申请', '参加城乡居民基本医疗保险', '身份证复印件\n医保卡\n医疗费用发票\n出院小结\n费用清单', '1.提交报销材料\n2.初审\n3.复审\n4.拨付报销款', '15个工作日', '医保办', 1);

-- 插入政策数据
INSERT IGNORE INTO policies (id, title, category, summary, content, department, publish_date, views, status) VALUES
(1, '关于加强涉农补贴发放管理的通知', 'agriculture', '规范涉农补贴发放流程，确保惠农资金及时足额发放到位', '<h3>一、补贴范围</h3><p>凡在本镇范围内从事种植、养殖等农业生产活动的农户和农业经营主体，均可按规定申请相应补贴。</p><h3>二、补贴标准</h3><p>1. 种粮补贴：每亩100元/年<br>2. 农机购置补贴：按购买价格的30%补贴<br>3. 良种补贴：每亩15元/季</p><h3>三、申请流程</h3><p>农户向村委会提交申请→村级审核→镇农业办复核→公示→发放</p>', '农业农村办', '2026-01-15', 328, 1),
(2, '周口店镇文旅产业发展规划（2026-2030）', 'tourism', '充分发挥周口店遗址等文化资源优势，打造文旅融合发展新格局', '<h3>发展目标</h3><p>到2030年，将周口店镇打造成为北京西南地区重要的文化旅游目的地，年接待游客量突破200万人次。</p><h3>重点项目</h3><p>1. 周口店遗址博物馆升级改造<br>2. 北京人文化体验中心<br>3. 乡村旅游精品线路开发<br>4. 特色民宿集群建设</p><h3>扶持政策</h3><p>对新开办的文旅企业，给予3年税收优惠；对改造升级的民宿项目，给予最高10万元补贴。</p>', '文旅办', '2026-02-20', 256, 1),
(3, '优化营商环境若干措施', 'business', '进一步简化审批流程，降低企业经营成本，优化营商环境', '<h3>审批提速</h3><p>1. 营业执照办理时间缩短至3个工作日<br>2. 食品经营许可证审批时限缩短至7个工作日<br>3. 建设工程规划许可实行并联审批</p><h3>降低成本</h3><p>1. 小微企业免收年检费<br>2. 创业担保贷款额度提高至30万元<br>3. 房租补贴最高每月2000元</p>', '经济发展办', '2026-03-01', 189, 1),
(4, '城乡居民医疗保障政策解读', 'livelihood', '解读最新城乡居民基本医疗保险政策，提高群众保障水平', '<h3>参保范围</h3><p>本镇户籍居民及持有本镇居住证的常住人口均可参加城乡居民基本医疗保险。</p><h3>报销比例</h3><p>1. 一级医院：报销比例85%<br>2. 二级医院：报销比例70%<br>3. 三级医院：报销比例55%<br>4. 门诊报销比例：50%</p><h3>大病保险</h3><p>个人自付费用超过起付线部分，按60%-80%比例报销，不设封顶线。</p>', '医保办', '2026-02-28', 412, 1),
(5, '农村人居环境整治提升方案', 'agriculture', '深入推进农村人居环境整治，建设美丽宜居乡村', '<h3>整治重点</h3><p>1. 农村厕所革命：新建改建卫生厕所500座<br>2. 生活垃圾治理：实现垃圾分类全覆盖<br>3. 污水治理：建设污水处理设施3处<br>4. 村庄绿化：新增绿化面积5000平方米</p><h3>奖励措施</h3><p>对评为"美丽庭院"的农户奖励500元/户，对评为"美丽乡村"的村庄奖励5万元。</p>', '环境整治办', '2026-01-25', 167, 1);

-- 插入测试工单数据
INSERT IGNORE INTO service_orders (id, order_number, user_id, item_id, item_name, materials, status, staff_id, submit_time, process_time, complete_time, estimated_time, remark) VALUES
(1, 'WD20260315100001', 1, 3, '涉农补贴申请', '身份证复印件、土地承包证', 'completed', 2, '2026-03-10 10:00:00', '2026-03-11 09:00:00', '2026-03-15 14:30:00', '20个工作日', '已审核通过，补贴将于本月底发放'),
(2, 'WD20260316100002', 1, 1, '居民户口迁移', '身份证、户口簿', 'processing', 2, '2026-03-12 14:30:00', '2026-03-13 10:00:00', NULL, '15个工作日', '材料已审核，等待上级审批'),
(3, 'WD20260317100003', 2, 6, '养老保险办理', '身份证、户口簿、照片', 'pending', NULL, '2026-03-16 09:15:00', NULL, NULL, '7个工作日', NULL),
(4, 'WD20260317100004', 3, 4, '营业执照办理', '身份证、经营场所证明', 'pending', NULL, '2026-03-17 08:30:00', NULL, NULL, '5个工作日', NULL);

-- 插入反馈数据
INSERT IGNORE INTO feedbacks (id, user_id, feedback_type, content, contact_name, contact_phone, status, reply, reply_time, staff_id, created_at) VALUES
(1, 1, 'consultation', '请问涉农补贴什么时候可以发放到账？', '王大明', '13900001111', 'completed', '您好，根据规定，补贴将在审核通过后30个工作日内发放到您的银行卡，请耐心等待。', '2026-03-12 15:00:00', 2, '2026-03-11 10:00:00'),
(2, 2, 'suggestion', '[公共服务] 建议在黄山店村增设便民服务站，方便老年人办事', '李小红', '13900002222', 'pending', NULL, NULL, NULL, '2026-03-15 14:00:00'),
(3, 1, 'complaint', '户口迁移办理进度太慢，已经等了半个月了', '王大明', '13900001111', 'processing', NULL, NULL, NULL, '2026-03-16 09:00:00');

-- 插入评价数据
INSERT IGNORE INTO evaluations (id, user_id, order_id, efficiency_score, attitude_score, overall_score, comment, created_at) VALUES
(1, 1, 1, 4, 5, 4, '办理速度还可以，工作人员态度很好', '2026-03-15 15:00:00'),
(2, 2, NULL, 3, 4, 4, '总体服务不错，希望能提供更多在线办理功能', '2026-03-14 10:00:00');

-- 插入公告数据
INSERT IGNORE INTO notices (id, title, content, status, created_at) VALUES
(1, '关于2026年清明节放假安排的通知', '根据国务院办公厅通知精神，2026年清明节放假安排如下：4月4日至4月6日放假调休，共3天。节假日期间政务服务大厅暂停对外服务，网上服务不受影响。', 1, '2026-03-10 09:00:00'),
(2, '政务服务平台系统升级通知', '为进一步提升服务质量，我平台将于2026年3月20日凌晨2:00-6:00进行系统升级维护，届时平台将暂时无法访问，请提前做好安排。给您带来不便，敬请谅解。', 1, '2026-03-15 14:00:00');
