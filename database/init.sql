-- 周口店镇政务服务便民平台数据库初始化脚本

CREATE DATABASE IF NOT EXISTS zkd_gov_service DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE zkd_gov_service;

-- 用户信息表
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    real_name VARCHAR(50) NOT NULL COMMENT '真实姓名',
    id_card VARCHAR(18) UNIQUE NOT NULL COMMENT '身份证号',
    phone VARCHAR(11) UNIQUE NOT NULL COMMENT '手机号',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    user_type ENUM('resident', 'enterprise', 'individual') DEFAULT 'resident' COMMENT '用户类型',
    village VARCHAR(100) COMMENT '所在村落',
    status TINYINT DEFAULT 1 COMMENT '状态：1启用 0禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_phone (phone),
    INDEX idx_id_card (id_card)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';

-- 政务工作人员表
CREATE TABLE IF NOT EXISTS staff (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL COMMENT '账号',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    real_name VARCHAR(50) NOT NULL COMMENT '姓名',
    department VARCHAR(100) COMMENT '部门',
    position VARCHAR(50) COMMENT '职位',
    phone VARCHAR(11) COMMENT '联系电话',
    email VARCHAR(100) COMMENT '邮箱',
    role_id INT COMMENT '角色ID',
    status TINYINT DEFAULT 1 COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='政务工作人员表';

-- 角色权限表
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_name VARCHAR(50) NOT NULL COMMENT '角色名称',
    permissions TEXT COMMENT '权限列表(JSON)',
    description VARCHAR(200) COMMENT '角色描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限表';

-- 政务事项清单表
CREATE TABLE IF NOT EXISTS service_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    item_name VARCHAR(200) NOT NULL COMMENT '事项名称',
    item_type ENUM('personal', 'enterprise', 'livelihood') NOT NULL COMMENT '事项类型',
    category VARCHAR(100) COMMENT '分类',
    conditions TEXT COMMENT '办理条件',
    materials TEXT COMMENT '所需材料(JSON)',
    process TEXT COMMENT '办理流程(JSON)',
    time_limit VARCHAR(50) COMMENT '办理时限',
    department VARCHAR(100) COMMENT '办理部门',
    description TEXT COMMENT '事项描述',
    status TINYINT DEFAULT 1 COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type (item_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='政务事项清单表';

-- 办事工单表
CREATE TABLE IF NOT EXISTS service_orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) UNIQUE NOT NULL COMMENT '工单号',
    user_id INT NOT NULL COMMENT '用户ID',
    item_id INT NOT NULL COMMENT '事项ID',
    item_name VARCHAR(200) COMMENT '事项名称',
    materials TEXT COMMENT '提交材料(JSON)',
    status ENUM('pending', 'processing', 'completed', 'rejected', 'cancelled') DEFAULT 'pending' COMMENT '状态',
    staff_id INT COMMENT '处理人员ID',
    submit_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
    process_time TIMESTAMP NULL COMMENT '处理时间',
    complete_time TIMESTAMP NULL COMMENT '完成时间',
    estimated_time VARCHAR(50) COMMENT '预计完成时间',
    remark TEXT COMMENT '备注',
    INDEX idx_user (user_id),
    INDEX idx_order_number (order_number),
    INDEX idx_status (status),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (item_id) REFERENCES service_items(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='办事工单表';

-- 政策资讯表
CREATE TABLE IF NOT EXISTS policies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL COMMENT '政策标题',
    category ENUM('agriculture', 'tourism', 'business', 'livelihood', 'other') NOT NULL COMMENT '政策分类',
    summary TEXT COMMENT '政策摘要',
    content TEXT NOT NULL COMMENT '政策内容',
    publish_date DATE COMMENT '发布日期',
    department VARCHAR(100) COMMENT '发布部门',
    attachment VARCHAR(255) COMMENT '附件路径',
    views INT DEFAULT 0 COMMENT '浏览次数',
    status TINYINT DEFAULT 1 COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_publish_date (publish_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='政策资讯表';

-- 反馈咨询表（旧版兼容）
CREATE TABLE IF NOT EXISTS feedback (
    id INT PRIMARY KEY AUTO_INCREMENT,
    feedback_number VARCHAR(50) UNIQUE NOT NULL COMMENT '反馈编号',
    user_id INT COMMENT '用户ID',
    feedback_type ENUM('consult', 'suggestion', 'complaint') NOT NULL COMMENT '反馈类型',
    consult_type VARCHAR(50) COMMENT '咨询类型',
    content TEXT NOT NULL COMMENT '反馈内容',
    contact VARCHAR(100) COMMENT '联系方式',
    status ENUM('pending', 'processing', 'completed') DEFAULT 'pending' COMMENT '处理状态',
    reply TEXT COMMENT '回复内容',
    staff_id INT COMMENT '处理人员',
    submit_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reply_time TIMESTAMP NULL COMMENT '回复时间',
    INDEX idx_type (feedback_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='反馈咨询表';

-- 用户反馈表（前端提交使用）
CREATE TABLE IF NOT EXISTS feedbacks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT COMMENT '用户ID',
    contact_name VARCHAR(50) NOT NULL COMMENT '联系人姓名',
    contact_phone VARCHAR(20) NOT NULL COMMENT '联系电话',
    feedback_type ENUM('complaint', 'suggestion', 'consultation', 'praise') DEFAULT 'suggestion' COMMENT '反馈类型',
    content TEXT NOT NULL COMMENT '反馈内容',
    status ENUM('pending', 'processing', 'completed') DEFAULT 'pending' COMMENT '处理状态',
    reply TEXT COMMENT '回复内容',
    staff_id INT COMMENT '处理人员ID',
    reply_time TIMESTAMP NULL COMMENT '回复时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户反馈表';

-- 通知公告表
CREATE TABLE IF NOT EXISTS notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL COMMENT '公告标题',
    content TEXT NOT NULL COMMENT '公告内容',
    status TINYINT DEFAULT 1 COMMENT '状态：1已发布 0草稿',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知公告表';

-- 满意度评价表
CREATE TABLE IF NOT EXISTS evaluations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT COMMENT '用户ID',
    order_id INT COMMENT '工单ID',
    item_name VARCHAR(200) COMMENT '评价事项',
    efficiency_score TINYINT COMMENT '办事效率评分',
    attitude_score TINYINT COMMENT '服务态度评分',
    overall_score TINYINT COMMENT '整体满意度评分',
    comment TEXT COMMENT '评价意见',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='满意度评价表';

-- 预约记录表
CREATE TABLE IF NOT EXISTS appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    appointment_number VARCHAR(50) UNIQUE NOT NULL COMMENT '预约号',
    user_id INT NOT NULL COMMENT '用户ID',
    service_type VARCHAR(50) COMMENT '服务类型',
    appointment_date DATE COMMENT '预约日期',
    appointment_time VARCHAR(50) COMMENT '预约时间段',
    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_date (appointment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约记录表';

-- 系统日志表
CREATE TABLE IF NOT EXISTS system_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT COMMENT '用户ID',
    user_type ENUM('user', 'staff') COMMENT '用户类型',
    log_type VARCHAR(50) COMMENT '日志类型',
    action VARCHAR(100) COMMENT '操作',
    description TEXT COMMENT '描述',
    operator_id INT COMMENT '操作人ID',
    ip_address VARCHAR(50) COMMENT 'IP地址',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统日志表';

-- 插入初始管理员数据
INSERT IGNORE INTO staff (username, password, real_name, department, position, role_id) VALUES
('admin', MD5('admin123'), '系统管理员', '镇政府', '超级管理员', 1);

-- 插入角色数据
INSERT IGNORE INTO roles (role_name, permissions, description) VALUES
('超级管理员', '["all"]', '拥有所有权限'),
('部门管理员', '["manage_orders", "manage_policies", "view_statistics"]', '管理本部门业务'),
('经办人员', '["process_orders", "reply_feedback"]', '处理工单和反馈');

-- 插入测试用户数据
INSERT IGNORE INTO users (real_name, id_card, phone, password, user_type, village) VALUES
('王大明', '110111199001011234', '13900001111', MD5('123456'), 'resident', '周口店村'),
('李小红', '110111199502022345', '13900002222', MD5('123456'), 'resident', '龙骨山社区'),
('赵企业', '110111198803033456', '13900003333', MD5('123456'), 'enterprise', '周口店镇');

-- 插入示例政务事项
INSERT IGNORE INTO service_items (item_name, item_type, category, conditions, materials, process, time_limit, department, description) VALUES
-- 个人办事
('涉农补贴申请', 'personal', '农业服务', '本镇农户，符合补贴政策要求', '["身份证", "户口本", "土地承包证明", "银行卡"]', '["提交申请材料", "材料审核", "现场核查", "公示", "发放补贴"]', '20个工作日', '农业服务中心', '为符合条件的农户提供各类涉农补贴申请服务'),
('户籍迁移办理', 'personal', '户籍服务', '符合迁移条件的本镇居民', '["身份证", "户口本", "迁移证明", "房产证或租房合同"]', '["提交申请", "材料审核", "派出所审批", "办理迁移"]', '15个工作日', '派出所', '办理户籍迁入迁出手续'),
('医保报销', 'personal', '医疗服务', '参加医保的本镇居民', '["身份证", "医保卡", "医疗费用发票", "病历"]', '["提交材料", "审核报销", "财务审批", "发放报销款"]', '10个工作日', '医保服务中心', '办理医疗费用报销'),
('养老金领取', 'personal', '社保服务', '达到退休年龄的参保人员', '["身份证", "社保卡", "退休证"]', '["提交申请", "资格审核", "办理手续", "按月发放"]', '5个工作日', '社保服务中心', '办理养老金领取手续'),
('生育登记', 'personal', '计生服务', '符合生育政策的夫妻', '["身份证", "结婚证", "户口本"]', '["提交申请", "审核材料", "登记备案", "发放证明"]', '3个工作日', '计生办', '办理生育登记手续'),

-- 企业办事
('个体工商户注册', 'enterprise', '工商服务', '年满18周岁，具有完全民事行为能力', '["身份证", "经营场所证明", "申请表"]', '["提交申请", "名称核准", "材料审核", "领取执照"]', '5个工作日', '工商服务窗口', '办理个体工商户营业执照注册'),
('企业营业执照变更', 'enterprise', '工商服务', '已注册的企业', '["营业执照正副本", "变更申请表", "相关证明材料"]', '["提交申请", "材料审核", "工商审批", "换发执照"]', '7个工作日', '工商服务窗口', '办理企业营业执照变更手续'),
('税务登记', 'enterprise', '税务服务', '新注册企业或个体工商户', '["营业执照", "身份证", "经营场所证明"]', '["提交申请", "税务审核", "登记备案", "发放税务登记证"]', '3个工作日', '税务所', '办理税务登记手续'),
('食品经营许可', 'enterprise', '食品安全', '从事食品经营的企业或个体户', '["营业执照", "健康证", "经营场所平面图", "食品安全管理制度"]', '["提交申请", "现场核查", "审核批准", "发放许可证"]', '10个工作日', '市场监管所', '办理食品经营许可证'),

-- 民生服务
('社保查询', 'livelihood', '民生服务', '本镇居民', '["身份证"]', '["身份验证", "查询信息"]', '即时办理', '社保服务中心', '查询个人社保缴纳情况'),
('公积金查询', 'livelihood', '民生服务', '缴纳公积金的职工', '["身份证", "公积金账号"]', '["身份验证", "查询信息"]', '即时办理', '公积金管理中心', '查询个人公积金账户信息'),
('低保申请', 'livelihood', '民政服务', '符合低保条件的困难家庭', '["身份证", "户口本", "收入证明", "困难证明"]', '["提交申请", "入户调查", "民主评议", "公示审批"]', '30个工作日', '民政办', '办理城乡居民最低生活保障'),
('残疾人补贴申请', 'livelihood', '民政服务', '持有残疾证的本镇居民', '["身份证", "户口本", "残疾证"]', '["提交申请", "资格审核", "公示", "发放补贴"]', '15个工作日', '民政办', '办理残疾人生活补贴和护理补贴'),
('老年人优待证办理', 'livelihood', '民政服务', '年满60周岁的本镇居民', '["身份证", "户口本", "近期照片"]', '["提交申请", "审核材料", "制作证件", "发放证件"]', '5个工作日', '民政办', '办理老年人优待证');

-- 插入示例政策
INSERT IGNORE INTO policies (title, category, summary, content, publish_date, department) VALUES
-- 涉农政策
('2026年周口店镇涉农补贴政策', 'agriculture', '为支持农业发展，对符合条件的农户给予补贴', '<h3>一、补贴对象</h3><p>本镇从事农业生产的农户，包括种植业、养殖业等。</p><h3>二、补贴标准</h3><p>1. 粮食种植补贴：每亩100元<br>2. 蔬菜种植补贴：每亩150元<br>3. 养殖补贴：按规模给予相应补贴</p><h3>三、申请流程</h3><p>1. 提交申请材料<br>2. 村委会初审<br>3. 镇农业服务中心审核<br>4. 公示无异议后发放</p>', '2026-01-15', '镇农业服务中心'),
('农村土地承包经营权确权政策', 'agriculture', '保障农民土地承包经营权益', '<h3>政策背景</h3><p>为进一步明确农村土地承包关系，保护农民合法权益，开展土地承包经营权确权登记颁证工作。</p><h3>工作内容</h3><p>1. 土地测量<br>2. 权属调查<br>3. 登记造册<br>4. 颁发证书</p>', '2026-01-20', '镇农业服务中心'),
('农业保险补贴政策', 'agriculture', '降低农业生产风险，保障农民收益', '<p>对参加农业保险的农户给予保费补贴，中央财政补贴40%，市级财政补贴30%，区级财政补贴20%，农户自缴10%。</p>', '2026-02-05', '镇农业服务中心'),

-- 文旅政策
('周口店镇文旅产业发展扶持办法', 'tourism', '支持文旅产业发展，促进乡村振兴', '<h3>一、扶持对象</h3><p>在周口店镇从事文化旅游产业的企业、个体工商户和农户。</p><h3>二、扶持措施</h3><p>1. 民宿发展补贴：新建或改造民宿，按投资额给予20%补贴，最高10万元<br>2. 旅游项目补贴：开发特色旅游项目，给予项目资金支持<br>3. 文化活动补贴：举办文化活动，给予活动经费支持</p>', '2026-02-01', '镇文旅办'),
('乡村旅游示范户评选办法', 'tourism', '评选表彰优秀乡村旅游经营户', '<p>每年评选10户乡村旅游示范户，给予表彰和奖励，并在宣传推广、项目申报等方面给予优先支持。</p>', '2026-01-25', '镇文旅办'),

-- 营商政策
('小微企业税收优惠政策解读', 'business', '小微企业可享受税收减免优惠', '<h3>优惠对象</h3><p>符合条件的小型微利企业和个体工商户。</p><h3>优惠内容</h3><p>1. 增值税：月销售额10万元以下免征增值税<br>2. 企业所得税：年应纳税所得额100万元以下，减按25%计入应纳税所得额，按20%税率缴纳<br>3. 个人所得税：个体工商户年应纳税所得额100万元以下部分，减半征收</p>', '2026-01-20', '镇财政所'),
('创业担保贷款政策', 'business', '为创业者提供贷款支持', '<p>符合条件的创业者可申请最高20万元的创业担保贷款，由政府提供贴息支持。</p>', '2026-02-10', '镇人社所'),
('企业社保补贴政策', 'business', '减轻企业社保负担', '<p>对招用本镇户籍人员的企业，给予社保补贴，补贴标准为企业实际缴纳社保费用的50%，补贴期限最长3年。</p>', '2026-01-28', '镇人社所'),

-- 民生政策
('城乡居民基本医疗保险政策', 'livelihood', '保障城乡居民基本医疗需求', '<h3>参保对象</h3><p>本镇户籍居民，未参加职工医保的均可参加。</p><h3>缴费标准</h3><p>2026年度个人缴费标准为每人每年380元。</p><h3>报销比例</h3><p>1. 门诊：50%-70%<br>2. 住院：70%-90%<br>3. 大病保险：80%-95%</p>', '2026-01-10', '镇医保办'),
('城乡居民养老保险政策', 'livelihood', '保障城乡居民老年基本生活', '<p>年满16周岁（不含在校学生），未参加职工养老保险的本镇户籍居民，可参加城乡居民养老保险。缴费档次从每年300元到3000元不等，政府给予相应补贴。</p>', '2026-01-12', '镇社保所'),
('困难群众救助政策', 'livelihood', '保障困难群众基本生活', '<p>对符合条件的低保户、特困人员、低收入家庭等困难群众，给予生活救助、医疗救助、住房救助、教育救助等多种形式的救助。</p>', '2026-02-08', '镇民政办'),
('老年人优待政策', 'livelihood', '保障老年人合法权益', '<p>60周岁以上老年人可享受免费乘坐公交车、免费游览公园、优先就医等优待政策。80周岁以上老年人每月发放高龄津贴。</p>', '2026-01-18', '镇民政办');
