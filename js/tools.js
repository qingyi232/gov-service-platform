// 便民辅助页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // 进度查询（支持关键词）
    document.getElementById('checkProgressBtn')?.addEventListener('click', function() {
        const keyword = document.getElementById('progressKeyword').value.trim();
        if (keyword) {
            checkProgress(keyword);
        } else {
            alert('请输入查询关键词');
        }
    });

    // 社保查询
    document.getElementById('socialSecurityBtn')?.addEventListener('click', function() {
        const idCard = document.getElementById('idCard').value.trim();
        if (idCard) {
            querySocialSecurity(idCard);
        } else {
            alert('请输入身份证号');
        }
    });

    // 公积金查询
    document.getElementById('fundQueryBtn')?.addEventListener('click', function() {
        const account = document.getElementById('fundAccount').value.trim();
        if (account) {
            queryFund(account);
        } else {
            alert('请输入公积金账号');
        }
    });

    // 预约服务
    document.getElementById('appointmentBtn')?.addEventListener('click', function() {
        const serviceType = document.getElementById('serviceType').value;
        const date = document.getElementById('appointmentDate').value;
        const time = document.getElementById('appointmentTime').value;
        
        if (serviceType && date && time) {
            submitAppointment(serviceType, date, time);
        } else {
            alert('请填写完整的预约信息');
        }
    });
});

// 查询进度（支持关键词：工单号或事项名称）
function checkProgress(keyword) {
    const resultDiv = document.getElementById('progressResult');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = '<p style="text-align:center;color:#999;">查询中...</p>';
    
    fetch(`api/check_progress.php?keyword=${encodeURIComponent(keyword)}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const orders = data.data?.orders || [];
                if (orders.length === 0) {
                    resultDiv.innerHTML = '<p style="color:#f44336;">未找到匹配的工单信息</p>';
                    return;
                }
                
                const statusMap = {
                    'pending': '待处理',
                    'processing': '处理中',
                    'completed': '已完成',
                    'rejected': '已驳回',
                    'cancelled': '已取消'
                };
                const statusColors = {
                    'pending': '#f57c00',
                    'processing': '#1976d2',
                    'completed': '#388e3c',
                    'rejected': '#d32f2f',
                    'cancelled': '#9e9e9e'
                };
                
                let html = '';
                orders.forEach(order => {
                    const color = statusColors[order.status] || '#333';
                    const nextSteps = getNextSteps(order.status, order.item_name);
                    
                    html += `
                        <div class="query-result" style="background:#f9f9f9;padding:15px;border-radius:6px;border-left:4px solid ${color};margin-bottom:12px;">
                            <p style="margin:8px 0;"><strong>工单号：</strong>${order.order_number}</p>
                            <p style="margin:8px 0;"><strong>事项名称：</strong>${order.item_name}</p>
                            <p style="margin:8px 0;"><strong>当前状态：</strong><span style="color:${color};font-weight:600;">${statusMap[order.status] || order.status}</span></p>
                            <p style="margin:8px 0;"><strong>提交时间：</strong>${order.submit_time}</p>
                            <p style="margin:8px 0;"><strong>预计完成：</strong>${order.estimated_time || '待确定'}</p>
                            <div class="next-steps-panel" style="margin-top:12px;padding:12px;background:#fff;border-radius:4px;border:1px solid #e0e0e0;">
                                <p style="margin:0 0 8px;font-weight:600;color:#c8232c;">后续流程</p>
                                ${nextSteps}
                            </div>
                        </div>
                    `;
                });
                
                resultDiv.innerHTML = html;
            } else {
                resultDiv.innerHTML = `<p style="color:#f44336;">${data.message || '未找到匹配的工单'}</p>`;
            }
        })
        .catch(error => {
            console.error('查询失败:', error);
            resultDiv.innerHTML = '<p style="color:#f44336;">查询失败，请检查输入是否正确</p>';
        });
}

function getNextSteps(status, itemName) {
    const allSteps = ['提交申请', '材料审核', '业务办理', '审批通过', '办结通知'];
    let currentIdx = 0;
    switch (status) {
        case 'pending': currentIdx = 0; break;
        case 'processing': currentIdx = 2; break;
        case 'completed': currentIdx = 4; break;
        case 'rejected': currentIdx = -1; break;
        case 'cancelled': currentIdx = -1; break;
        default: currentIdx = 0;
    }
    
    if (status === 'completed') {
        return '<p style="color:#388e3c;margin:0;">该工单已办结，感谢您的使用。</p>';
    }
    if (status === 'rejected') {
        return '<p style="color:#d32f2f;margin:0;">该工单已被驳回，请查看备注了解原因，如有疑问可前往互动反馈页面咨询。</p>';
    }
    if (status === 'cancelled') {
        return '<p style="color:#9e9e9e;margin:0;">该工单已取消。如需重新办理，请前往办事服务页面重新提交。</p>';
    }
    
    let html = '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">';
    allSteps.forEach((step, idx) => {
        const done = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        const bgColor = done ? '#c8232c' : '#e0e0e0';
        const textColor = done ? '#fff' : '#999';
        const border = isCurrent ? '2px solid #c8232c' : 'none';
        html += `<span style="display:inline-block;padding:4px 10px;border-radius:12px;background:${bgColor};color:${textColor};font-size:12px;border:${border};white-space:nowrap;">${step}</span>`;
        if (idx < allSteps.length - 1) {
            html += '<span style="color:#ccc;">→</span>';
        }
    });
    html += '</div>';
    
    const remaining = allSteps.slice(currentIdx + 1);
    if (remaining.length > 0) {
        html += `<p style="margin:8px 0 0;font-size:13px;color:#666;">下一步：<strong>${remaining[0]}</strong>，请耐心等待工作人员处理。</p>`;
    }
    
    return html;
}

// 查询社保
function querySocialSecurity(idCard) {
    const resultDiv = document.getElementById('socialSecurityResult');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = '<p style="text-align:center;color:#999;">查询中...</p>';
    
    fetch(`api/query_social_security.php?id_card=${idCard}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const info = data.data?.info || data.info;
                if (info) {
                    resultDiv.innerHTML = `
                        <div class="query-result" style="background:#e3f2fd;padding:15px;border-radius:6px;border-left:4px solid #2196f3;">
                            <p style="margin:8px 0;"><strong>姓名：</strong>${info.name}</p>
                            <p style="margin:8px 0;"><strong>缴费状态：</strong><span style="color:#2196f3;font-weight:600;">${info.status}</span></p>
                            <p style="margin:8px 0;"><strong>累计缴费：</strong>${info.total_months}个月</p>
                            <p style="margin:8px 0;"><strong>个人账户：</strong>¥${info.account_balance}</p>
                        </div>
                    `;
                } else {
                    resultDiv.innerHTML = '<p style="color:#f44336;">未找到社保信息</p>';
                }
            } else {
                resultDiv.innerHTML = `<p style="color:#f44336;">${data.message || '查询失败'}</p>`;
            }
        })
        .catch(error => {
            console.error('查询失败:', error);
            resultDiv.innerHTML = '<p style="color:#f44336;">查询失败，请检查身份证号是否正确</p>';
        });
}

// 查询公积金
function queryFund(account) {
    const resultDiv = document.getElementById('fundResult');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = '<p style="text-align:center;color:#999;">查询中...</p>';
    
    fetch(`api/query_fund.php?account=${account}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const info = data.data?.info || data.info;
                if (info) {
                    resultDiv.innerHTML = `
                        <div class="query-result" style="background:#fff3e0;padding:15px;border-radius:6px;border-left:4px solid #ff9800;">
                            <p style="margin:8px 0;"><strong>账户余额：</strong><span style="color:#ff9800;font-weight:600;font-size:18px;">¥${info.balance}</span></p>
                            <p style="margin:8px 0;"><strong>月缴存额：</strong>¥${info.monthly_deposit}</p>
                            <p style="margin:8px 0;"><strong>缴存状态：</strong>${info.status}</p>
                        </div>
                    `;
                } else {
                    resultDiv.innerHTML = '<p style="color:#f44336;">未找到公积金信息</p>';
                }
            } else {
                resultDiv.innerHTML = `<p style="color:#f44336;">${data.message || '查询失败'}</p>`;
            }
        })
        .catch(error => {
            console.error('查询失败:', error);
            resultDiv.innerHTML = '<p style="color:#f44336;">查询失败，请检查账号是否正确</p>';
        });
}

// 提交预约
function submitAppointment(serviceType, date, time) {
    const formData = new FormData();
    formData.append('serviceType', serviceType);
    formData.append('date', date);
    formData.append('time', time);
    
    fetch('api/submit_appointment.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const appointmentNumber = data.data?.appointment_number || data.appointment_number;
            alert('预约成功！\n\n预约号：' + appointmentNumber + '\n\n请按时前往办理，如需取消请提前联系我们。');
            // 清空表单
            document.getElementById('serviceType').value = '';
            document.getElementById('appointmentDate').value = '';
            document.getElementById('appointmentTime').value = '';
        } else {
            alert('预约失败：' + (data.message || '请稍后重试'));
        }
    })
    .catch(error => {
        console.error('预约失败:', error);
        alert('预约失败，请稍后重试');
    });
}
