document.addEventListener('DOMContentLoaded', function() {
    var userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
        alert('请先登录');
        window.location.href = 'login.html';
        return;
    }

    var user = JSON.parse(userInfo);
    document.getElementById('ucUserName').textContent = user.real_name || '未设置姓名';
    document.getElementById('ucUserPhone').textContent = user.phone || '';
    if (user.id_card && user.real_name) {
        document.getElementById('ucVerifyBadge').style.display = 'inline-block';
    }

    var navItems = document.querySelectorAll('.uc-nav-item');
    navItems.forEach(function(item) {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            navItems.forEach(function(n) { n.classList.remove('active'); });
            this.classList.add('active');
            var section = this.dataset.section;
            document.querySelectorAll('.uc-section').forEach(function(s) { s.classList.remove('active'); });
            document.getElementById('section-' + section).classList.add('active');
            loadSection(section);
        });
    });

    var hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById('section-' + hash)) {
        navItems.forEach(function(n) { n.classList.remove('active'); });
        var targetNav = document.querySelector('[data-section="' + hash + '"]');
        if (targetNav) targetNav.classList.add('active');
        document.querySelectorAll('.uc-section').forEach(function(s) { s.classList.remove('active'); });
        document.getElementById('section-' + hash).classList.add('active');
        loadSection(hash);
    } else {
        loadSection('appointments');
    }

    loadProfile();
});

function loadProfile() {
    fetch('api/get_user_center.php?section=profile')
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success && data.data.user) {
                var u = data.data.user;
                document.getElementById('ucUserName').textContent = u.real_name || '未设置姓名';
                document.getElementById('ucUserPhone').textContent = u.phone || '';
                if (u.id_card && u.real_name) {
                    document.getElementById('ucVerifyBadge').style.display = 'inline-block';
                }
                window._ucUser = u;
            }
        })
        .catch(function() {});
}

function loadSection(section) {
    switch (section) {
        case 'appointments': loadAppointments(); break;
        case 'orders': loadOrders(); break;
        case 'evaluations': loadEvaluations(); break;
        case 'verify': loadVerify(); break;
        case 'notices': loadNotices(); break;
    }
}

// 我的预约
function loadAppointments() {
    var container = document.getElementById('appointmentsList');
    container.innerHTML = '<p class="uc-loading">加载中...</p>';

    fetch('api/get_user_center.php?section=appointments')
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success) {
                var list = data.data.appointments || [];
                if (list.length === 0) {
                    container.innerHTML = '<div class="uc-empty"><p>暂无预约记录</p><a href="tools.html">去预约办事</a></div>';
                    return;
                }
                var html = '';
                var statusMap = { pending: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消' };
                list.forEach(function(item) {
                    html += '<div class="uc-card">' +
                        '<div class="uc-card-header">' +
                            '<span class="uc-card-title">' + (item.service_type || '预约办事') + '</span>' +
                            '<span class="uc-card-status ' + item.status + '">' + (statusMap[item.status] || item.status) + '</span>' +
                        '</div>' +
                        '<div class="uc-card-info">' +
                            '<span>预约号：' + (item.appointment_number || '-') + '</span>' +
                            '<span>日期：' + (item.appointment_date || '-') + '</span>' +
                            '<span>时段：' + (item.appointment_time || '-') + '</span>' +
                        '</div>' +
                        (item.status === 'pending' ? '<div class="uc-card-actions"><button class="uc-btn-secondary" onclick="cancelAppointment(' + item.id + ')">取消预约</button></div>' : '') +
                    '</div>';
                });
                container.innerHTML = html;
            } else {
                container.innerHTML = '<p class="uc-loading">加载失败</p>';
            }
        })
        .catch(function() { container.innerHTML = '<p class="uc-loading">网络错误</p>'; });
}

// 我的工单
function loadOrders() {
    var container = document.getElementById('ordersList');
    container.innerHTML = '<p class="uc-loading">加载中...</p>';

    fetch('api/get_user_center.php?section=orders')
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success) {
                var list = data.data.orders || [];
                if (list.length === 0) {
                    container.innerHTML = '<div class="uc-empty"><p>暂无工单记录</p><a href="service.html">去办事</a></div>';
                    return;
                }
                var html = '';
                var statusMap = { pending: '待处理', processing: '处理中', completed: '已完成', rejected: '已驳回', cancelled: '已取消' };
                list.forEach(function(item) {
                    html += '<div class="uc-card">' +
                        '<div class="uc-card-header">' +
                            '<span class="uc-card-title">' + (item.item_name || '未知事项') + '</span>' +
                            '<span class="uc-card-status ' + item.status + '">' + (statusMap[item.status] || item.status) + '</span>' +
                        '</div>' +
                        '<div class="uc-card-info">' +
                            '<span>工单号：' + item.order_number + '</span>' +
                            '<span>提交：' + (item.submit_time || '-') + '</span>' +
                            (item.department ? '<span>部门：' + item.department + '</span>' : '') +
                        '</div>' +
                        '<div class="uc-card-actions">' +
                            '<a href="order_detail.html?order_number=' + item.order_number + '" class="uc-btn-primary">查看详情</a>' +
                            (item.status === 'completed' ? '<button class="uc-btn-secondary" onclick="goEvaluate(' + item.id + ')">去评价</button>' : '') +
                        '</div>' +
                    '</div>';
                });
                container.innerHTML = html;
            } else {
                container.innerHTML = '<p class="uc-loading">加载失败</p>';
            }
        })
        .catch(function() { container.innerHTML = '<p class="uc-loading">网络错误</p>'; });
}

// 我的评价
function loadEvaluations() {
    var container = document.getElementById('evaluationsList');
    container.innerHTML = '<p class="uc-loading">加载中...</p>';

    fetch('api/get_user_center.php?section=evaluations')
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success) {
                var list = data.data.evaluations || [];
                if (list.length === 0) {
                    container.innerHTML = '<div class="uc-empty"><p>暂无评价记录</p><p style="font-size:13px;color:#bbb;">完成工单后可以进行评价</p></div>';
                    return;
                }
                var html = '';
                list.forEach(function(item) {
                    var stars = '';
                    var score = item.overall_score || 0;
                    for (var i = 0; i < 5; i++) { stars += i < score ? '★' : '☆'; }
                    html += '<div class="uc-card">' +
                        '<div class="uc-card-header">' +
                            '<span class="uc-card-title">' + (item.item_name || '工单评价') + '</span>' +
                            '<span class="uc-stars">' + stars + '</span>' +
                        '</div>' +
                        '<div class="uc-card-info">' +
                            '<span>工单号：' + (item.order_number || '-') + '</span>' +
                            '<span>效率：' + (item.efficiency_score || 0) + '分</span>' +
                            '<span>态度：' + (item.attitude_score || 0) + '分</span>' +
                            '<span>评价时间：' + (item.created_at || '-') + '</span>' +
                        '</div>' +
                        (item.comment ? '<div style="margin-top:10px;color:#666;font-size:14px;">' + item.comment + '</div>' : '') +
                    '</div>';
                });
                container.innerHTML = html;
            } else {
                container.innerHTML = '<p class="uc-loading">加载失败</p>';
            }
        })
        .catch(function() { container.innerHTML = '<p class="uc-loading">网络错误</p>'; });
}

// 实名认证
function loadVerify() {
    var container = document.getElementById('verifyContent');
    var u = window._ucUser;

    if (!u) {
        fetch('api/get_user_center.php?section=profile')
            .then(function(r) { return r.json(); })
            .then(function(data) {
                if (data.success) {
                    window._ucUser = data.data.user;
                    renderVerify(data.data.user);
                }
            });
        return;
    }
    renderVerify(u);
}

function renderVerify(u) {
    var container = document.getElementById('verifyContent');
    var isVerified = u.id_card && u.real_name;

    var html = '<div class="uc-verify-status ' + (isVerified ? 'verified' : 'unverified') + '">' +
        '<svg viewBox="0 0 24 24" width="24" height="24"><path d="' +
        (isVerified ? 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z' : 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z') +
        '" fill="currentColor"/></svg>' +
        '<span>' + (isVerified ? '已完成实名认证' : '尚未完成实名认证，请填写以下信息') + '</span>' +
    '</div>';

    html += '<form class="uc-verify-form" id="verifyForm">' +
        '<div class="form-group">' +
            '<label>手机号</label>' +
            '<input type="text" value="' + (u.phone || '') + '" disabled>' +
        '</div>' +
        '<div class="form-group">' +
            '<label>真实姓名 <span style="color:#c8232c;">*</span></label>' +
            '<input type="text" id="vRealName" value="' + (u.real_name || '') + '" placeholder="请输入真实姓名">' +
        '</div>' +
        '<div class="form-group">' +
            '<label>身份证号 <span style="color:#c8232c;">*</span></label>' +
            '<input type="text" id="vIdCard" value="' + (u.id_card || '') + '" placeholder="请输入18位身份证号" maxlength="18">' +
        '</div>' +
        '<div class="form-group">' +
            '<label>所在村/地址</label>' +
            '<input type="text" id="vVillage" value="' + (u.village || '') + '" placeholder="请输入所在村或地址">' +
        '</div>' +
        '<div class="form-group">' +
            '<label>用户类型</label>' +
            '<input type="text" value="' + ({ resident: '居民', enterprise: '企业', individual: '个体工商户' }[u.user_type] || '居民') + '" disabled>' +
        '</div>' +
        '<button type="submit" class="uc-btn-primary" style="padding:10px 30px;font-size:15px;">' + (isVerified ? '更新认证信息' : '提交实名认证') + '</button>' +
    '</form>';

    container.innerHTML = html;

    document.getElementById('verifyForm').addEventListener('submit', function(e) {
        e.preventDefault();
        var realName = document.getElementById('vRealName').value.trim();
        var idCard = document.getElementById('vIdCard').value.trim();
        var village = document.getElementById('vVillage').value.trim();

        if (!realName) { alert('请输入真实姓名'); return; }
        if (!idCard || idCard.length !== 18) { alert('请输入正确的18位身份证号'); return; }

        var fd = new FormData();
        fd.append('real_name', realName);
        fd.append('id_card', idCard);
        fd.append('village', village);

        fetch('api/update_user_profile.php', { method: 'POST', body: fd })
            .then(function(r) { return r.json(); })
            .then(function(data) {
                if (data.success) {
                    alert('实名认证信息更新成功！');
                    if (data.data.user) {
                        window._ucUser = data.data.user;
                        localStorage.setItem('userInfo', JSON.stringify(data.data.user));
                        document.getElementById('ucUserName').textContent = data.data.user.real_name;
                        document.getElementById('ucVerifyBadge').style.display = 'inline-block';
                    }
                    loadVerify();
                } else {
                    alert(data.message || '更新失败');
                }
            })
            .catch(function() { alert('网络错误，请稍后重试'); });
    });
}

// 消息通知
function loadNotices() {
    var container = document.getElementById('noticesList');
    container.innerHTML = '<p class="uc-loading">加载中...</p>';

    fetch('api/get_user_center.php?section=notices')
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success) {
                var list = data.data.notices || [];
                if (list.length === 0) {
                    container.innerHTML = '<div class="uc-empty"><p>暂无消息通知</p></div>';
                    return;
                }
                var html = '';
                list.forEach(function(item) {
                    html += '<div class="uc-notice-card">' +
                        '<h4>' + item.title + '</h4>' +
                        '<p>' + (item.content.length > 100 ? item.content.substring(0, 100) + '...' : item.content) + '</p>' +
                        '<span class="notice-time">' + item.created_at + '</span>' +
                    '</div>';
                });
                container.innerHTML = html;
            } else {
                container.innerHTML = '<p class="uc-loading">加载失败</p>';
            }
        })
        .catch(function() { container.innerHTML = '<p class="uc-loading">网络错误</p>'; });
}

// 取消预约
function cancelAppointment(id) {
    if (!confirm('确定要取消这个预约吗？')) return;

    var fd = new FormData();
    fd.append('id', id);
    fd.append('action', 'cancel');

    fetch('api/submit_appointment.php', { method: 'POST', body: fd })
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success) {
                alert('预约已取消');
                loadAppointments();
            } else {
                alert(data.message || '取消失败');
            }
        })
        .catch(function() { alert('网络错误'); });
}

// 去评价
function goEvaluate(orderId) {
    var score = prompt('请给本次服务评分（1-5分）：');
    if (!score) return;
    score = parseInt(score);
    if (isNaN(score) || score < 1 || score > 5) { alert('请输入1-5之间的数字'); return; }

    var comment = prompt('请输入评价内容（可选）：') || '';

    var fd = new FormData();
    fd.append('order_id', orderId);
    fd.append('efficiency_score', score);
    fd.append('attitude_score', score);
    fd.append('overall_score', score);
    fd.append('comment', comment);

    fetch('api/submit_evaluation.php', { method: 'POST', body: fd })
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success) {
                alert('评价提交成功！');
                loadOrders();
            } else {
                alert(data.message || '评价失败');
            }
        })
        .catch(function() { alert('网络错误'); });
}
