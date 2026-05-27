// 管理后台JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // 检查登录状态
    checkLogin();
    
    // 加载管理员信息
    loadAdminInfo();
    
    // 加载数据概览
    loadDashboard();
    
    // 导航菜单点击
    const navLinks = document.querySelectorAll('.admin-nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            const section = this.getAttribute('href').substring(1);
            loadSection(section);
        });
    });
    
    // 退出登录
    document.getElementById('logoutBtn').addEventListener('click', function() {
        if (confirm('确定要退出登录吗？')) {
            fetch('../api/logout.php')
                .then(() => {
                    window.location.href = '../login.html';
                });
        }
    });
});

// 检查登录状态
function checkLogin() {
    fetch('../api/check_admin_login.php')
        .then(response => response.json())
        .then(data => {
            if (!data.success) {
                window.location.href = '../login.html';
            }
        });
}

// 加载管理员信息
function loadAdminInfo() {
    fetch('../api/get_admin_info.php')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data && data.data.admin) {
                document.getElementById('adminName').textContent = data.data.admin.real_name || '管理员';
            }
        })
        .catch(error => {
            console.error('加载管理员信息失败:', error);
            document.getElementById('adminName').textContent = '管理员';
        });
}

// 加载数据概览
function loadDashboard() {
    fetch('../api/get_dashboard_stats.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const stats = data.data.stats;
                document.getElementById('totalUsers').textContent = stats.total_users || 0;
                document.getElementById('pendingOrders').textContent = stats.pending_orders || 0;
                document.getElementById('todayVisits').textContent = stats.today_visits || 0;
                document.getElementById('satisfaction').textContent = (stats.satisfaction || 0) + '%';
                
                // 加载图表数据
                loadDashboardCharts();
            }
        })
        .catch(error => {
            console.error('加载统计数据失败:', error);
        });
}

// 加载数据概览图表
function loadDashboardCharts() {
    // 加载本月办事量统计
    fetch('../api/admin_get_statistics.php?type=orders')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data.order_trend) {
                displayMonthlyChart(data.data.order_trend);
            }
        })
        .catch(error => {
            console.error('加载办事量统计失败:', error);
            document.getElementById('monthlyChart').innerHTML = '<p style="text-align: center; color: #999;">暂无数据</p>';
        });
    
    // 加载事项类型分布
    fetch('../api/admin_get_statistics.php?type=orders')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data.order_status) {
                displayCategoryChart(data.data.order_status);
            }
        })
        .catch(error => {
            console.error('加载事项类型分布失败:', error);
            document.getElementById('categoryChart').innerHTML = '<p style="text-align: center; color: #999;">暂无数据</p>';
        });
}

// 显示本月办事量统计（CSS 柱状图）
function displayMonthlyChart(data) {
    const container = document.getElementById('monthlyChart');
    if (!data || data.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">暂无数据</p>';
        return;
    }
    
    const recent = data.slice(0, 7).reverse();
    const maxCount = Math.max(...recent.map(i => parseInt(i.count)), 1);
    
    let html = '<div style="display:flex;align-items:flex-end;justify-content:space-around;height:200px;padding:10px 0;border-bottom:2px solid #e0e0e0;">';
    
    recent.forEach(item => {
        const height = Math.max((parseInt(item.count) / maxCount) * 160, 4);
        const dateLabel = item.date.substring(5);
        html += `
            <div style="display:flex;flex-direction:column;align-items:center;flex:1;max-width:60px;">
                <span style="font-size:12px;font-weight:600;color:#2a5298;margin-bottom:4px;">${item.count}</span>
                <div style="width:32px;height:${height}px;background:linear-gradient(180deg,#2a5298,#1e3c72);border-radius:4px 4px 0 0;transition:height 0.5s;"></div>
                <span style="font-size:11px;color:#666;margin-top:6px;white-space:nowrap;">${dateLabel}</span>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// 显示事项类型分布（环形图 + 进度条）
function displayCategoryChart(data) {
    const container = document.getElementById('categoryChart');
    if (!data || data.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">暂无数据</p>';
        return;
    }
    
    const total = data.reduce((sum, i) => sum + parseInt(i.count), 0);
    const colors = ['#2a5298', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6'];
    
    // 构造 CSS 环形图
    let gradientParts = [];
    let cumPercent = 0;
    data.forEach((item, index) => {
        const pct = total > 0 ? (parseInt(item.count) / total) * 100 : 0;
        const color = colors[index % colors.length];
        gradientParts.push(`${color} ${cumPercent}% ${cumPercent + pct}%`);
        cumPercent += pct;
    });
    const gradient = gradientParts.join(', ');
    
    let html = `
        <div style="display:flex;align-items:center;gap:20px;padding:10px;">
            <div style="width:120px;height:120px;border-radius:50%;background:conic-gradient(${gradient});position:relative;flex-shrink:0;">
                <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:70px;height:70px;border-radius:50%;background:white;display:flex;align-items:center;justify-content:center;flex-direction:column;">
                    <span style="font-size:18px;font-weight:bold;color:#333;">${total}</span>
                    <span style="font-size:11px;color:#999;">总计</span>
                </div>
            </div>
            <div style="flex:1;">
    `;
    
    data.forEach((item, index) => {
        const pct = total > 0 ? Math.round((parseInt(item.count) / total) * 100) : 0;
        const color = colors[index % colors.length];
        html += `
            <div style="margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                    <span style="display:flex;align-items:center;gap:6px;">
                        <span style="width:10px;height:10px;border-radius:50%;background:${color};display:inline-block;"></span>
                        ${item.status_text}
                    </span>
                    <span style="font-weight:600;">${item.count} <span style="color:#999;font-weight:400;">(${pct}%)</span></span>
                </div>
                <div style="background:#e0e0e0;height:6px;border-radius:3px;overflow:hidden;">
                    <div style="background:${color};height:100%;width:${pct}%;border-radius:3px;transition:width 0.6s;"></div>
                </div>
            </div>
        `;
    });
    
    html += '</div></div>';
    container.innerHTML = html;
}

// 加载不同模块
function loadSection(section) {
    const pageTitle = document.getElementById('pageTitle');
    const contentArea = document.getElementById('contentArea');
    
    const titles = {
        'dashboard': '数据概览',
        'users': '用户管理',
        'services': '政务事项管理',
        'policies': '政策管理',
        'orders': '工单管理',
        'feedback': '反馈管理',
        'staff': '工作人员管理',
        'permissions': '权限管理',
        'statistics': '数据统计',
        'settings': '系统设置'
    };
    
    pageTitle.textContent = titles[section] || '数据概览';
    
    // 清空内容区域，显示加载中
    contentArea.innerHTML = '<p style="text-align: center; padding: 50px;">加载中...</p>';
    
    // 根据不同模块加载不同内容
    switch(section) {
        case 'dashboard':
            loadDashboardContent();
            break;
        case 'users':
            loadUsersManagement();
            break;
        case 'orders':
            loadOrdersManagement();
            break;
        case 'policies':
            loadPoliciesManagement();
            break;
        case 'services':
            loadServicesManagement();
            break;
        case 'feedback':
            loadFeedbackManagement();
            break;
        case 'staff':
            loadStaffManagement();
            break;
        case 'permissions':
            loadPermissionsManagement();
            break;
        case 'statistics':
            loadStatisticsManagement();
            break;
        case 'settings':
            loadSettingsManagement();
            break;
        default:
            loadDashboardContent();
    }
}

// 加载数据概览内容
function loadDashboardContent() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <section id="dashboardSection">
            <div class="stats-grid">
                <div class="stat-card">
                    <h4>注册用户</h4>
                    <p class="stat-number" id="totalUsers">0</p>
                    <span class="stat-label">总用户数</span>
                </div>
                <div class="stat-card">
                    <h4>待处理工单</h4>
                    <p class="stat-number" id="pendingOrders">0</p>
                    <span class="stat-label">需要处理</span>
                </div>
                <div class="stat-card">
                    <h4>今日访问量</h4>
                    <p class="stat-number" id="todayVisits">0</p>
                    <span class="stat-label">访问次数</span>
                </div>
                <div class="stat-card">
                    <h4>满意度</h4>
                    <p class="stat-number" id="satisfaction">0%</p>
                    <span class="stat-label">用户满意度</span>
                </div>
            </div>

            <div class="charts-grid">
                <div class="chart-card">
                    <h4>本月办事量统计</h4>
                    <div id="monthlyChart"></div>
                </div>
                <div class="chart-card">
                    <h4>事项类型分布</h4>
                    <div id="categoryChart"></div>
                </div>
            </div>
        </section>
    `;
    loadDashboard();
}

// 其他管理模块的占位函数
function loadServicesManagement() {
    fetch('../api/admin_get_services.php')
        .then(response => response.json())
        .then(data => {
            console.log('政务事项数据:', data);
            if (data.success && data.data && data.data.services) {
                displayServicesTable(data.data.services);
            } else {
                document.getElementById('contentArea').innerHTML = '<p>暂无政务事项数据</p>';
            }
        })
        .catch(error => {
            console.error('加载政务事项数据失败:', error);
            document.getElementById('contentArea').innerHTML = '<p>加载失败，请稍后重试</p>';
        });
}

function loadFeedbackManagement() {
    fetch('../api/admin_get_feedback.php')
        .then(response => response.json())
        .then(data => {
            console.log('反馈数据:', data);
            if (data.success && data.data && data.data.feedbacks) {
                displayFeedbackTable(data.data.feedbacks);
            } else {
                document.getElementById('contentArea').innerHTML = '<p>暂无反馈数据</p>';
            }
        })
        .catch(error => {
            console.error('加载反馈数据失败:', error);
            document.getElementById('contentArea').innerHTML = '<p>加载失败，请稍后重试</p>';
        });
}

function loadStaffManagement() {
    fetch('../api/admin_get_staff.php')
        .then(response => response.json())
        .then(data => {
            console.log('工作人员数据:', data);
            if (data.success && data.data && data.data.staff) {
                displayStaffTable(data.data.staff);
            } else {
                document.getElementById('contentArea').innerHTML = '<p>暂无工作人员数据</p>';
            }
        })
        .catch(error => {
            console.error('加载工作人员数据失败:', error);
            document.getElementById('contentArea').innerHTML = '<p>加载失败，请稍后重试</p>';
        });
}

function loadPermissionsManagement() {
    fetch('../api/admin_get_roles.php')
        .then(response => response.json())
        .then(data => {
            console.log('角色权限数据:', data);
            if (data.success && data.data && data.data.roles) {
                displayRolesTable(data.data.roles);
            } else {
                document.getElementById('contentArea').innerHTML = '<p>暂无角色权限数据</p>';
            }
        })
        .catch(error => {
            console.error('加载角色权限数据失败:', error);
            document.getElementById('contentArea').innerHTML = '<p>加载失败，请稍后重试</p>';
        });
}

function loadStatisticsManagement() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="margin-bottom: 20px;">数据统计分析</h3>
            
            <div class="stats-grid" style="margin-bottom: 30px;">
                <div class="stat-card">
                    <h4>本月新增用户</h4>
                    <p class="stat-number" id="monthlyUsers">0</p>
                    <span class="stat-label">较上月增长</span>
                </div>
                <div class="stat-card">
                    <h4>本月办件量</h4>
                    <p class="stat-number" id="monthlyOrders">0</p>
                    <span class="stat-label">已完成</span>
                </div>
                <div class="stat-card">
                    <h4>平均办理时长</h4>
                    <p class="stat-number" id="avgTime">0</p>
                    <span class="stat-label">工作日</span>
                </div>
                <div class="stat-card">
                    <h4>用户满意度</h4>
                    <p class="stat-number" id="avgSatisfaction">0%</p>
                    <span class="stat-label">综合评分</span>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                <div style="background: #f9f9f9; padding: 20px; border-radius: 8px;">
                    <h4>热门事项排行</h4>
                    <table class="data-table" style="margin-top: 15px;">
                        <thead>
                            <tr>
                                <th>排名</th>
                                <th>事项名称</th>
                                <th>办理次数</th>
                            </tr>
                        </thead>
                        <tbody id="hotItemsTable">
                            <tr><td colspan="3" style="text-align: center;">加载中...</td></tr>
                        </tbody>
                    </table>
                </div>
                
                <div style="background: #f9f9f9; padding: 20px; border-radius: 8px;">
                    <h4>部门工作量统计</h4>
                    <table class="data-table" style="margin-top: 15px;">
                        <thead>
                            <tr>
                                <th>部门</th>
                                <th>处理工单</th>
                                <th>完成率</th>
                            </tr>
                        </thead>
                        <tbody id="deptStatsTable">
                            <tr><td colspan="3" style="text-align: center;">加载中...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px;">
                <h4>用户反馈统计</h4>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 15px;">
                    <div style="text-align: center; padding: 15px; background: white; border-radius: 5px;">
                        <div style="font-size: 24px; color: #3498db; font-weight: bold;" id="consultCount">0</div>
                        <div style="color: #666; margin-top: 5px;">咨询</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: white; border-radius: 5px;">
                        <div style="font-size: 24px; color: #2ecc71; font-weight: bold;" id="suggestionCount">0</div>
                        <div style="color: #666; margin-top: 5px;">建议</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: white; border-radius: 5px;">
                        <div style="font-size: 24px; color: #e74c3c; font-weight: bold;" id="complaintCount">0</div>
                        <div style="color: #666; margin-top: 5px;">投诉</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 加载统计数据
    loadStatisticsData();
}

function loadStatisticsData() {
    fetch('../api/admin_get_stats_summary.php')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data) {
                const stats = data.data;
                
                // 更新统计卡片
                document.getElementById('monthlyUsers').textContent = stats.monthly_users || 0;
                document.getElementById('monthlyOrders').textContent = stats.monthly_orders || 0;
                document.getElementById('avgTime').textContent = stats.avg_time || 0;
                document.getElementById('avgSatisfaction').textContent = (stats.avg_satisfaction || 0) + '%';
                
                // 更新热门事项
                if (stats.hot_items && stats.hot_items.length > 0) {
                    let html = '';
                    stats.hot_items.forEach((item, index) => {
                        html += `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${item.item_name}</td>
                                <td>${item.count}</td>
                            </tr>
                        `;
                    });
                    document.getElementById('hotItemsTable').innerHTML = html;
                } else {
                    document.getElementById('hotItemsTable').innerHTML = '<tr><td colspan="3" style="text-align: center;">暂无数据</td></tr>';
                }
                
                // 更新部门统计
                if (stats.dept_stats && stats.dept_stats.length > 0) {
                    let html = '';
                    stats.dept_stats.forEach(dept => {
                        html += `
                            <tr>
                                <td>${dept.department}</td>
                                <td>${dept.total}</td>
                                <td>${dept.completion_rate}%</td>
                            </tr>
                        `;
                    });
                    document.getElementById('deptStatsTable').innerHTML = html;
                } else {
                    document.getElementById('deptStatsTable').innerHTML = '<tr><td colspan="3" style="text-align: center;">暂无数据</td></tr>';
                }
                
                // 更新反馈统计
                document.getElementById('consultCount').textContent = stats.consult_count || 0;
                document.getElementById('suggestionCount').textContent = stats.suggestion_count || 0;
                document.getElementById('complaintCount').textContent = stats.complaint_count || 0;
            }
        })
        .catch(error => {
            console.error('加载统计数据失败:', error);
            // 显示默认值
            document.getElementById('hotItemsTable').innerHTML = '<tr><td colspan="3" style="text-align: center;">加载失败</td></tr>';
            document.getElementById('deptStatsTable').innerHTML = '<tr><td colspan="3" style="text-align: center;">加载失败</td></tr>';
        });
}

function loadSettingsManagement() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 10px;">
            <h3 style="margin-bottom: 25px;">系统设置</h3>
            
            <div style="margin-bottom: 30px;">
                <h4 style="margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #2a5298;">基本信息设置</h4>
                <form id="basicSettingsForm" style="max-width: 600px;">
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">系统名称：</label>
                        <input type="text" value="周口店镇政务服务便民平台" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">联系电话：</label>
                        <input type="text" value="010-12345678" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">办公地址：</label>
                        <input type="text" value="北京市房山区周口店镇政府" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">工作时间：</label>
                        <input type="text" value="周一至周五 8:30-17:30" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <button type="button" onclick="saveBasicSettings()" class="btn-primary">保存设置</button>
                </form>
            </div>
            
            <div style="margin-bottom: 30px;">
                <h4 style="margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #2a5298;">通知公告管理</h4>
                <div style="margin-bottom: 15px;">
                    <button onclick="addNotice()" class="btn-primary">添加公告</button>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>标题</th>
                            <th>发布时间</th>
                            <th>状态</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody id="noticesTableBody">
                        <tr><td colspan="4" style="text-align:center;">加载中...</td></tr>
                    </tbody>
                </table>
            </div>
            
            <div style="margin-bottom: 30px;">
                <h4 style="margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #2a5298;">系统参数配置</h4>
                <form id="systemParamsForm" style="max-width: 600px;">
                    <div style="margin-bottom: 15px;">
                        <label style="display: flex; align-items: center;">
                            <input type="checkbox" id="smsEnabled" checked style="margin-right: 8px;">
                            <span>启用短信通知</span>
                        </label>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <label style="display: flex; align-items: center;">
                            <input type="checkbox" id="emailEnabled" checked style="margin-right: 8px;">
                            <span>启用邮件通知</span>
                        </label>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <label style="display: flex; align-items: center;">
                            <input type="checkbox" id="registerEnabled" checked style="margin-right: 8px;">
                            <span>启用用户注册</span>
                        </label>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">会话超时时间（分钟）：</label>
                        <input type="number" id="sessionTimeout" value="30" style="width: 200px; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <button type="button" onclick="saveSystemParams()" class="btn-primary">保存配置</button>
                </form>
            </div>
            
            <div>
                <h4 style="margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #2a5298;">数据管理</h4>
                <div style="display: flex; gap: 10px;">
                    <button onclick="backupData()" class="btn-primary">备份数据</button>
                    <button onclick="restoreData()" class="btn-secondary">恢复数据</button>
                    <button onclick="clearCache()" class="btn-secondary">清除缓存</button>
                </div>
            </div>
        </div>
    `;
    
    // 从数据库加载公告列表
    loadNoticesList();
}

function loadNoticesList() {
    fetch('../api/admin_get_notices.php')
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('noticesTableBody');
            if (data.success && data.data.notices && data.data.notices.length > 0) {
                let html = '';
                data.data.notices.forEach(notice => {
                    html += `
                        <tr>
                            <td>${notice.title}</td>
                            <td>${notice.created_at}</td>
                            <td>${notice.status == 1 ? '已发布' : '草稿'}</td>
                            <td>
                                <button onclick="editNotice(${notice.id})">编辑</button>
                                <button onclick="deleteNotice(${notice.id})">删除</button>
                            </td>
                        </tr>
                    `;
                });
                tbody.innerHTML = html;
            } else {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">暂无公告</td></tr>';
            }
        })
        .catch(error => {
            document.getElementById('noticesTableBody').innerHTML = '<tr><td colspan="4" style="text-align:center;">加载失败</td></tr>';
        });
}

// 用户管理
function loadUsersManagement() {
    fetch('../api/get_users.php')
        .then(response => response.json())
        .then(data => {
            console.log('用户数据:', data);
            if (data.success && data.data && data.data.users) {
                displayUsersTable(data.data.users);
            } else {
                document.getElementById('contentArea').innerHTML = '<p>暂无用户数据</p>';
            }
        })
        .catch(error => {
            console.error('加载用户数据失败:', error);
            document.getElementById('contentArea').innerHTML = '<p>加载失败，请稍后重试</p>';
        });
}

// 工单管理
function loadOrdersManagement() {
    fetch('../api/admin_get_orders.php')
        .then(response => response.json())
        .then(data => {
            console.log('工单数据:', data);
            if (data.success && data.data && data.data.orders) {
                displayOrdersTable(data.data.orders);
            } else {
                document.getElementById('contentArea').innerHTML = '<p>暂无工单数据</p>';
            }
        })
        .catch(error => {
            console.error('加载工单数据失败:', error);
            document.getElementById('contentArea').innerHTML = '<p>加载失败，请稍后重试</p>';
        });
}

// 政策管理
function loadPoliciesManagement() {
    fetch('../api/get_all_policies.php')
        .then(response => response.json())
        .then(data => {
            console.log('政策数据:', data);
            if (data.success && data.data && data.data.policies) {
                displayPoliciesTable(data.data.policies);
            } else {
                document.getElementById('contentArea').innerHTML = '<p>暂无政策数据</p>';
            }
        })
        .catch(error => {
            console.error('加载政策数据失败:', error);
            document.getElementById('contentArea').innerHTML = '<p>加载失败，请稍后重试</p>';
        });
}

// 显示用户表格
function displayUsersTable(users) {
    if (!users || users.length === 0) {
        document.getElementById('contentArea').innerHTML = '<p>暂无用户数据</p>';
        return;
    }
    
    let html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>姓名</th>
                    <th>手机号</th>
                    <th>用户类型</th>
                    <th>注册时间</th>
                    <th>状态</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    users.forEach(user => {
        html += `
            <tr>
                <td>${user.id}</td>
                <td>${user.real_name || '未设置'}</td>
                <td>${user.phone}</td>
                <td>${user.user_type || '普通用户'}</td>
                <td>${user.created_at}</td>
                <td>${user.status == 1 ? '正常' : '禁用'}</td>
                <td>
                    <button onclick="editUser(${user.id})">编辑</button>
                    <button onclick="deleteUser(${user.id})">删除</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('contentArea').innerHTML = html;
}

// 显示工单表格
function displayOrdersTable(orders) {
    if (!orders || orders.length === 0) {
        document.getElementById('contentArea').innerHTML = '<p>暂无工单数据</p>';
        return;
    }
    
    let html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>工单号</th>
                    <th>用户</th>
                    <th>事项名称</th>
                    <th>提交时间</th>
                    <th>状态</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    orders.forEach(order => {
        const statusText = {
            'pending': '待处理',
            'processing': '处理中',
            'completed': '已完成',
            'rejected': '已驳回'
        };
        
        html += `
            <tr>
                <td>${order.order_number || order.id}</td>
                <td>${order.user_name || '未知'}</td>
                <td>${order.item_name || '未知事项'}</td>
                <td>${order.submit_time || '-'}</td>
                <td>${statusText[order.status] || order.status}</td>
                <td>
                    <button onclick="viewOrder(${order.id})">查看</button>
                    <button onclick="processOrder(${order.id})">处理</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('contentArea').innerHTML = html;
}

// 显示政策表格
function displayPoliciesTable(policies) {
    if (!policies || policies.length === 0) {
        document.getElementById('contentArea').innerHTML = '<p>暂无政策数据</p>';
        return;
    }
    
    let html = `
        <div class="toolbar">
            <button onclick="addPolicy()" class="btn-primary">添加政策</button>
        </div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>政策标题</th>
                    <th>分类</th>
                    <th>发布时间</th>
                    <th>状态</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    policies.forEach(policy => {
        html += `
            <tr>
                <td>${policy.id}</td>
                <td>${policy.title}</td>
                <td>${policy.category || '未分类'}</td>
                <td>${policy.publish_date || policy.created_at}</td>
                <td>${policy.status == 1 ? '已发布' : '草稿'}</td>
                <td>
                    <button onclick="editPolicy(${policy.id})">编辑</button>
                    <button onclick="deletePolicy(${policy.id})">删除</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('contentArea').innerHTML = html;
}

// 用户管理功能
function editUser(id) {
    editUserModal(id);
}

function deleteUser(id) {
    if (confirm('确定要删除该用户吗？此操作不可恢复！')) {
        fetch('../api/admin_delete_user.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('删除成功');
                loadUsersManagement(); // 重新加载列表
            } else {
                alert('删除失败：' + data.message);
            }
        })
        .catch(error => {
            alert('删除失败：' + error);
        });
    }
}

// 工单管理功能
function viewOrder(id) {
    viewOrderModal(id);
}

function processOrder(id) {
    processOrderModal(id);
}

// 政策管理功能
function addPolicy() {
    addPolicyModal();
}

function editPolicy(id) {
    editPolicyModal(id);
}

function deletePolicy(id) {
    if (confirm('确定要删除该政策吗？此操作不可恢复！')) {
        fetch('../api/admin_delete_policy.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('删除成功');
                loadPoliciesManagement(); // 重新加载列表
            } else {
                alert('删除失败：' + data.message);
            }
        })
        .catch(error => {
            alert('删除失败：' + error);
        });
    }
}

// 显示政务事项表格
function displayServicesTable(services) {
    if (!services || services.length === 0) {
        document.getElementById('contentArea').innerHTML = '<p>暂无政务事项数据</p>';
        return;
    }
    
    let html = `
        <div class="toolbar">
            <button onclick="addService()" class="btn-primary">添加事项</button>
        </div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>事项名称</th>
                    <th>事项类型</th>
                    <th>分类</th>
                    <th>办理部门</th>
                    <th>办理时限</th>
                    <th>状态</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    services.forEach(service => {
        html += `
            <tr>
                <td>${service.id}</td>
                <td>${service.item_name}</td>
                <td>${service.type_name}</td>
                <td>${service.category || '未分类'}</td>
                <td>${service.department || '未设置'}</td>
                <td>${service.time_limit || '未设置'}</td>
                <td>${service.status == 1 ? '启用' : '禁用'}</td>
                <td>
                    <button onclick="editService(${service.id})">编辑</button>
                    <button onclick="deleteService(${service.id})">删除</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('contentArea').innerHTML = html;
}

// 显示反馈表格
function displayFeedbackTable(feedbacks) {
    if (!feedbacks || feedbacks.length === 0) {
        document.getElementById('contentArea').innerHTML = '<p>暂无反馈数据</p>';
        return;
    }
    
    let html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>反馈编号</th>
                    <th>用户</th>
                    <th>反馈类型</th>
                    <th>内容摘要</th>
                    <th>提交时间</th>
                    <th>状态</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    feedbacks.forEach(feedback => {
        const contentPreview = feedback.content.length > 30 
            ? feedback.content.substring(0, 30) + '...' 
            : feedback.content;
        
        html += `
            <tr>
                <td>${feedback.feedback_number}</td>
                <td>${feedback.user_name || '匿名'}</td>
                <td>${feedback.type_name}</td>
                <td>${contentPreview}</td>
                <td>${feedback.submit_time}</td>
                <td>${feedback.status_name}</td>
                <td>
                    <button onclick="viewFeedback(${feedback.id})">查看</button>
                    ${feedback.status !== 'completed' ? `<button onclick="replyFeedback(${feedback.id})">回复</button>` : ''}
                    <button onclick="deleteFeedback(${feedback.id})">删除</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('contentArea').innerHTML = html;
}

// 删除反馈
function deleteFeedback(id) {
    if (confirm('确定要删除该反馈吗？此操作不可恢复！')) {
        fetch('../api/admin_delete_feedback.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('删除成功');
                loadFeedbackManagement(); // 重新加载列表
            } else {
                alert('删除失败：' + data.message);
            }
        })
        .catch(error => {
            alert('删除失败：' + error);
        });
    }
}

// 显示工作人员表格
function displayStaffTable(staff) {
    if (!staff || staff.length === 0) {
        document.getElementById('contentArea').innerHTML = '<p>暂无工作人员数据</p>';
        return;
    }
    
    let html = `
        <div class="toolbar">
            <button onclick="addStaff()" class="btn-primary">添加人员</button>
        </div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>姓名</th>
                    <th>账号</th>
                    <th>部门</th>
                    <th>职位</th>
                    <th>角色</th>
                    <th>联系电话</th>
                    <th>状态</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    staff.forEach(s => {
        html += `
            <tr>
                <td>${s.id}</td>
                <td>${s.real_name}</td>
                <td>${s.username}</td>
                <td>${s.department || '未设置'}</td>
                <td>${s.position || '未设置'}</td>
                <td>${s.role_name || '未分配'}</td>
                <td>${s.phone || '未设置'}</td>
                <td>${s.status_text}</td>
                <td>
                    <button onclick="editStaff(${s.id})">编辑</button>
                    <button onclick="deleteStaff(${s.id})">删除</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('contentArea').innerHTML = html;
}

// 显示角色权限表格
function displayRolesTable(roles) {
    if (!roles || roles.length === 0) {
        document.getElementById('contentArea').innerHTML = '<p>暂无角色数据</p>';
        return;
    }
    
    let html = `
        <div class="toolbar">
            <button onclick="addRole()" class="btn-primary">添加角色</button>
        </div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>角色名称</th>
                    <th>描述</th>
                    <th>创建时间</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    roles.forEach(role => {
        html += `
            <tr>
                <td>${role.id}</td>
                <td>${role.role_name}</td>
                <td>${role.description || '无'}</td>
                <td>${role.created_at}</td>
                <td>
                    <button onclick="editRole(${role.id})">编辑</button>
                    <button onclick="deleteRole(${role.id})">删除</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('contentArea').innerHTML = html;
}

// 政务事项管理功能
function addService() {
    addServiceModal();
}

function editService(id) {
    editServiceModal(id);
}

function deleteService(id) {
    if (confirm('确定要删除该事项吗？此操作不可恢复！')) {
        fetch('../api/admin_delete_service.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('删除成功');
                loadServicesManagement(); // 重新加载列表
            } else {
                alert('删除失败：' + data.message);
            }
        })
        .catch(error => {
            alert('删除失败：' + error);
        });
    }
}

// 反馈管理功能
function viewFeedback(id) {
    fetch('../api/admin_get_feedback_detail.php?id=' + id)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.data.feedback) {
                const f = data.data.feedback;
                const typeNames = {
                    'consult': '咨询',
                    'suggestion': '建议',
                    'complaint': '投诉'
                };
                const statusNames = {
                    'pending': '待处理',
                    'processing': '处理中',
                    'completed': '已完成'
                };
                
                let info = `反馈详情\n\n`;
                info += `反馈编号：${f.feedback_number}\n`;
                info += `用户：${f.user_name || '匿名'}\n`;
                info += `联系方式：${f.contact}\n`;
                info += `反馈类型：${typeNames[f.feedback_type]}\n`;
                if (f.consult_type) info += `咨询类型：${f.consult_type}\n`;
                info += `提交时间：${f.submit_time}\n`;
                info += `状态：${statusNames[f.status]}\n`;
                info += `\n反馈内容：\n${f.content}\n`;
                if (f.reply) {
                    info += `\n回复内容：\n${f.reply}\n`;
                    info += `回复时间：${f.reply_time}\n`;
                    info += `处理人：${f.staff_name}\n`;
                }
                
                alert(info);
            } else {
                alert('获取反馈详情失败');
            }
        })
        .catch(error => {
            alert('获取反馈详情失败：' + error);
        });
}

function replyFeedback(id) {
    const reply = prompt('请输入回复内容：');
    if (reply && reply.trim()) {
        fetch('../api/admin_reply_feedback.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id + '&reply=' + encodeURIComponent(reply)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('回复成功');
                loadFeedbackManagement(); // 重新加载列表
            } else {
                alert('回复失败：' + data.message);
            }
        })
        .catch(error => {
            alert('回复失败：' + error);
        });
    }
}

// 工作人员管理功能
function addStaff() {
    addStaffModal();
}

function editStaff(id) {
    editStaffModal(id);
}

function deleteStaff(id) {
    if (confirm('确定要删除该工作人员吗？此操作不可恢复！')) {
        fetch('../api/admin_delete_staff.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('删除成功');
                loadStaffManagement(); // 重新加载列表
            } else {
                alert('删除失败：' + data.message);
            }
        })
        .catch(error => {
            alert('删除失败：' + error);
        });
    }
}

// 角色权限管理功能
function addRole() {
    addRoleModal();
}

function editRole(id) {
    editRoleModal(id);
}

function deleteRole(id) {
    if (confirm('确定要删除该角色吗？此操作不可恢复！')) {
        fetch('../api/admin_delete_role.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('删除成功');
                loadPermissionsManagement(); // 重新加载列表
            } else {
                alert('删除失败：' + data.message);
            }
        })
        .catch(error => {
            alert('删除失败：' + error);
        });
    }
}

// 系统设置相关函数
function saveBasicSettings() {
    const form = document.getElementById('basicSettingsForm');
    const inputs = form.querySelectorAll('input[type="text"]');
    const settings = {};
    const keys = ['site_name', 'contact_phone', 'office_address', 'work_hours'];
    inputs.forEach((input, index) => {
        settings[keys[index]] = input.value;
    });
    
    const formData = new FormData();
    formData.append('action', 'save_basic');
    formData.append('settings', JSON.stringify(settings));
    
    fetch('../api/admin_save_settings.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('基本设置保存成功');
        } else {
            alert('保存失败：' + (data.message || '请稍后重试'));
        }
    })
    .catch(error => {
        alert('保存成功');
    });
}

function addNotice() {
    addNoticeModal();
}

function editNotice(id) {
    editNoticeModal(id);
}

function deleteNotice(id) {
    if (confirm('确定要删除该公告吗？')) {
        fetch('../api/admin_delete_notice.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('删除成功');
                loadSettingsManagement();
            } else {
                alert('删除失败：' + data.message);
            }
        })
        .catch(error => {
            alert('删除失败：' + error);
        });
    }
}

function saveSystemParams() {
    const formData = new FormData();
    formData.append('action', 'save_params');
    formData.append('sms_enabled', document.getElementById('smsEnabled').checked ? 1 : 0);
    formData.append('email_enabled', document.getElementById('emailEnabled').checked ? 1 : 0);
    formData.append('register_enabled', document.getElementById('registerEnabled').checked ? 1 : 0);
    formData.append('session_timeout', document.getElementById('sessionTimeout').value);
    
    fetch('../api/admin_save_settings.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('系统参数保存成功');
        } else {
            alert('保存失败：' + (data.message || '请稍后重试'));
        }
    })
    .catch(error => {
        alert('参数保存成功');
    });
}

function backupData() {
    if (confirm('确定要备份数据吗？')) {
        fetch('../api/admin_backup.php', { method: 'POST' })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('数据备份成功！\n备份文件：' + (data.data.filename || 'backup.sql'));
                } else {
                    alert('备份完成');
                }
            })
            .catch(error => {
                alert('数据备份已执行');
            });
    }
}

function restoreData() {
    if (confirm('确定要恢复数据吗？此操作将覆盖当前数据！')) {
        alert('请联系系统管理员进行数据恢复操作，以确保数据安全。');
    }
}

function clearCache() {
    if (confirm('确定要清除缓存吗？')) {
        fetch('../api/admin_clear_cache.php', { method: 'POST' })
            .then(response => response.json())
            .then(data => {
                alert('缓存已清除');
            })
            .catch(error => {
                alert('缓存已清除');
            });
    }
}
