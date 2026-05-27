// 主页JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // 检查登录状态
    checkLoginStatus();
    
    // 初始化长辈模式（如果用户未登录）
    initElderMode();
    
    // 搜索功能
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            const keyword = searchInput.value.trim();
            if (keyword) {
                window.location.href = `search.php?keyword=${encodeURIComponent(keyword)}`;
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchBtn.click();
            }
        });
    }

    // 加载最新政策
    loadLatestPolicies();
});

// 检查登录状态
function checkLoginStatus() {
    console.log('开始检查登录状态...'); // 调试
    
    const userInfo = localStorage.getItem('userInfo');
    console.log('localStorage 中的用户信息:', userInfo); // 调试
    
    const userActions = document.querySelector('.user-actions');
    console.log('找到 .user-actions 元素:', userActions); // 调试
    
    if (!userActions) {
        console.error('.user-actions 元素不存在！'); // 调试
        return;
    }
    
    if (userInfo) {
        try {
            const user = JSON.parse(userInfo);
            console.log('解析后的用户信息:', user); // 调试
            
            userActions.innerHTML = `
                <span style="color: #333; margin-right: 10px;">欢迎，${user.real_name || user.phone}</span>
                <a href="user_center.html" class="btn-register" style="text-decoration:none;">个人中心</a>
                <button onclick="logout()" class="btn-login">退出</button>
                <button id="elderModeBtn">长辈模式</button>
            `;
            
            console.log('已更新 .user-actions 内容'); // 调试
            
            // 重新绑定长辈模式按钮
            initElderMode();
        } catch (e) {
            console.error('解析用户信息失败:', e); // 调试
        }
    } else {
        console.log('未登录'); // 调试
        // 未登录时也需要绑定长辈模式按钮
        initElderMode();
    }
}

// 初始化长辈模式
function initElderMode() {
    const elderModeBtn = document.getElementById('elderModeBtn');
    if (elderModeBtn) {
        // 移除旧的事件监听器（如果有）
        const newBtn = elderModeBtn.cloneNode(true);
        elderModeBtn.parentNode.replaceChild(newBtn, elderModeBtn);
        
        // 添加新的事件监听器
        newBtn.addEventListener('click', function() {
            document.body.classList.toggle('elder-mode');
            const isElderMode = document.body.classList.contains('elder-mode');
            localStorage.setItem('elderMode', isElderMode);
            this.textContent = isElderMode ? '退出长辈模式' : '长辈模式';
        });
        
        // 检查本地存储，恢复长辈模式状态
        if (localStorage.getItem('elderMode') === 'true') {
            document.body.classList.add('elder-mode');
            newBtn.textContent = '退出长辈模式';
        }
    }
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        fetch('api/logout.php')
            .then(response => response.json())
            .then(data => {
                localStorage.removeItem('userInfo');
                alert('已退出登录');
                window.location.reload();
            })
            .catch(error => {
                console.error('退出失败:', error);
                localStorage.removeItem('userInfo');
                window.location.reload();
            });
    }
}

// 加载最新政策
function loadLatestPolicies() {
    const policyList = document.getElementById('policyList');
    if (!policyList) return;

    fetch('api/get_policies.php?limit=5')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const policies = data.data.policies || [];
                if (policies.length === 0) {
                    policyList.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">暂无政策数据</p>';
                    return;
                }
                
                let html = '';
                policies.forEach(policy => {
                    html += `
                        <div class="policy-item" onclick="location.href='policy.html?id=${policy.id}'">
                            <h3>${policy.title}</h3>
                            <p>${policy.summary || '暂无摘要'}</p>
                            <div class="meta">
                                <span>${policy.category_name}</span>
                                <span>${policy.publish_date}</span>
                            </div>
                        </div>
                    `;
                });
                policyList.innerHTML = html;
            } else {
                policyList.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">加载失败，请稍后重试</p>';
            }
        })
        .catch(error => {
            console.error('加载政策失败:', error);
            policyList.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;">加载失败，请稍后重试</p>';
        });
}
