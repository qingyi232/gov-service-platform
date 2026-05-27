// 我的工单页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // 检查登录状态
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
        alert('请先登录');
        window.location.href = 'login.html';
        return;
    }
    
    // 加载工单列表
    loadOrders();
});

// 加载工单列表
function loadOrders() {
    const orderList = document.getElementById('orderList');
    
    fetch('api/get_orders.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const orders = data.data.orders || [];
                displayOrders(orders);
            } else {
                orderList.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">加载失败，请稍后重试</p>';
            }
        })
        .catch(error => {
            console.error('加载工单失败:', error);
            orderList.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">加载失败，请稍后重试</p>';
        });
}

// 显示工单列表
function displayOrders(orders) {
    const orderList = document.getElementById('orderList');
    
    if (orders.length === 0) {
        orderList.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
                </svg>
                <h3>暂无工单</h3>
                <p>您还没有提交过任何工单</p>
                <button onclick="location.href='service.html'">去办事</button>
            </div>
        `;
        return;
    }
    
    let html = '';
    orders.forEach(order => {
        const statusClass = order.status || 'pending';
        const statusText = getStatusText(order.status);
        
        html += `
            <div class="order-card">
                <div class="order-header">
                    <div class="order-number">
                        工单号：<span>${order.order_number}</span>
                    </div>
                    <div class="order-status ${statusClass}">${statusText}</div>
                </div>
                <div class="order-body">
                    <div class="order-info">
                        <div class="info-item">
                            <span class="info-label">办理事项</span>
                            <span class="info-value">${order.item_name}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">提交时间</span>
                            <span class="info-value">${order.submit_time}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">预计完成</span>
                            <span class="info-value">${order.estimated_time || '待确定'}</span>
                        </div>
                    </div>
                    ${order.remark ? `
                        <div class="order-remark">
                            <span class="info-label">备注信息</span>
                            <span class="info-value">${order.remark}</span>
                        </div>
                    ` : ''}
                </div>
                <div class="order-footer">
                    <button class="btn-detail" onclick="viewOrderDetail('${order.order_number}')">查看详情</button>
                    ${order.status === 'pending' ? `
                        <button class="btn-cancel" onclick="cancelOrder('${order.order_number}')">取消工单</button>
                    ` : ''}
                </div>
            </div>
        `;
    });
    
    orderList.innerHTML = html;
}

// 获取状态文本
function getStatusText(status) {
    const statusMap = {
        'pending': '待处理',
        'processing': '处理中',
        'completed': '已完成',
        'rejected': '已驳回',
        'cancelled': '已取消'
    };
    return statusMap[status] || '未知状态';
}

// 查看工单详情
function viewOrderDetail(orderNumber) {
    window.location.href = `order_detail.html?order_number=${orderNumber}`;
}

// 取消工单
function cancelOrder(orderNumber) {
    if (!confirm('确定要取消这个工单吗？取消后不可恢复。')) {
        return;
    }
    
    const formData = new FormData();
    formData.append('order_number', orderNumber);
    
    fetch('api/cancel_order.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('工单已成功取消');
            loadOrders();
        } else {
            alert(data.message || '取消失败，请稍后重试');
        }
    })
    .catch(error => {
        console.error('取消工单失败:', error);
        alert('网络错误，请稍后重试');
    });
}
