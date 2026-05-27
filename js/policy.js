// 政策服务页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const categoryBtns = document.querySelectorAll('.category-btn');
    const searchBtn = document.getElementById('policySearchBtn');
    const searchInput = document.getElementById('policySearchInput');

    // 检查URL参数，如果有id参数，直接显示详情
    const urlParams = new URLSearchParams(window.location.search);
    const policyId = urlParams.get('id');
    
    if (policyId) {
        showPolicyDetail(policyId);
    } else {
        var initialCategory = urlParams.get('category') || 'all';
        
        categoryBtns.forEach(function(btn) {
            if (btn.dataset.category === initialCategory) {
                categoryBtns.forEach(function(b) { b.classList.remove('active'); });
                btn.classList.add('active');
            }
        });
        
        loadPolicies(initialCategory);
    }

    // 分类切换
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const category = this.dataset.category;
            loadPolicies(category);
        });
    });

    // 搜索
    searchBtn.addEventListener('click', () => {
        const keyword = searchInput.value.trim();
        if (keyword) {
            searchPolicies(keyword);
        } else {
            alert('请输入搜索关键词');
        }
    });
    
    // 回车搜索
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });
});

// 加载政策列表
function loadPolicies(category) {
    fetch(`api/get_policies.php?category=${category}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // API返回的是 data.data.policies
                const policies = data.data?.policies || data.policies || [];
                displayPolicies(policies);
            } else {
                displayPolicies([]);
            }
        })
        .catch(error => {
            console.error('加载政策失败:', error);
            displayPolicies([]);
        });
}

// 搜索政策
function searchPolicies(keyword) {
    fetch(`api/search_policies.php?keyword=${encodeURIComponent(keyword)}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // API返回的是 data.data.policies
                const policies = data.data?.policies || data.policies || [];
                displayPolicies(policies);
            } else {
                displayPolicies([]);
            }
        })
        .catch(error => {
            console.error('搜索失败:', error);
            displayPolicies([]);
        });
}

// 显示政策列表
function displayPolicies(policies) {
    const policyItems = document.getElementById('policyItems');
    
    if (!policies || policies.length === 0) {
        policyItems.innerHTML = '<p style="text-align:center;color:#999;padding:40px 0;grid-column:1/-1;">暂无相关政策</p>';
        return;
    }
    
    let html = '';
    policies.forEach(policy => {
        html += `
            <div class="policy-card" onclick="showPolicyDetail(${policy.id})">
                <h3>${policy.title}</h3>
                <div class="policy-meta">
                    <span>${policy.publish_date}</span>
                    <span class="category-tag">${policy.category_name}</span>
                </div>
                <p>${policy.summary || '暂无摘要'}</p>
                <button class="btn-primary" onclick="event.stopPropagation(); showPolicyDetail(${policy.id})">查看详情</button>
            </div>
        `;
    });
    
    policyItems.innerHTML = html;
}

// 显示政策详情
function showPolicyDetail(policyId) {
    fetch(`api/get_policy_detail.php?id=${policyId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const policy = data.data.policy;
                document.getElementById('policyTitle').textContent = policy.title;
                document.getElementById('policyDate').textContent = '发布日期：' + policy.publish_date;
                document.getElementById('policyCategory').textContent = policy.category_name;
                document.getElementById('policyContent').innerHTML = policy.content;
                
                // 绑定按钮事件
                const consultBtn = document.getElementById('consultBtn');
                const downloadBtn = document.getElementById('downloadBtn');
                
                // 在线咨询按钮
                consultBtn.onclick = function() {
                    window.location.href = 'feedback.html?type=consult&policy=' + encodeURIComponent(policy.title);
                };
                
                // 下载政策文件按钮
                downloadBtn.onclick = function() {
                    downloadPolicyAsHTML(policy);
                };
                
                document.getElementById('policyDetailModal').style.display = 'block';
                
                // 更新URL但不刷新页面
                history.pushState(null, '', `policy.html?id=${policyId}`);
            } else {
                alert('加载政策详情失败');
            }
        })
        .catch(error => {
            console.error('加载详情失败:', error);
            alert('加载政策详情失败，请稍后重试');
        });
}

// 关闭模态框
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('policyDetailModal');
    if (!modal) return;
    
    const closeBtn = modal.querySelector('.close');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
            // 返回政策列表页面
            history.pushState(null, '', 'policy.html');
            loadPolicies('all');
        });
    }
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
            // 返回政策列表页面
            history.pushState(null, '', 'policy.html');
            loadPolicies('all');
        }
    });
    
    // 处理浏览器后退按钮
    window.addEventListener('popstate', function() {
        const urlParams = new URLSearchParams(window.location.search);
        const policyId = urlParams.get('id');
        
        if (policyId) {
            showPolicyDetail(policyId);
        } else {
            modal.style.display = 'none';
            loadPolicies('all');
        }
    });
});


// 下载政策为HTML文件
function downloadPolicyAsHTML(policy) {
    // 创建HTML内容
    const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${policy.title}</title>
    <style>
        body {
            font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
            line-height: 1.8;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            color: #333;
        }
        h1 {
            color: #c8232c;
            border-bottom: 3px solid #c8232c;
            padding-bottom: 15px;
            margin-bottom: 30px;
        }
        .meta {
            color: #666;
            font-size: 14px;
            margin-bottom: 30px;
            padding: 15px;
            background: #f5f5f5;
            border-radius: 6px;
        }
        .meta span {
            margin-right: 20px;
        }
        .content {
            font-size: 15px;
            line-height: 2;
        }
        .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #999;
            font-size: 13px;
            text-align: center;
        }
        @media print {
            body {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <h1>${policy.title}</h1>
    <div class="meta">
        <span><strong>发布日期：</strong>${policy.publish_date}</span>
        <span><strong>政策分类：</strong>${policy.category_name}</span>
        <span><strong>发布部门：</strong>${policy.department || '周口店镇人民政府'}</span>
    </div>
    <div class="content">
        ${policy.content}
    </div>
    <div class="footer">
        <p>来源：周口店镇政务服务便民平台</p>
        <p>下载时间：${new Date().toLocaleString('zh-CN')}</p>
    </div>
</body>
</html>
    `;
    
    // 创建Blob对象
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    
    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // 生成文件名（去除特殊字符）
    const fileName = policy.title.replace(/[\\/:*?"<>|]/g, '_') + '.html';
    link.download = fileName;
    
    // 触发下载
    document.body.appendChild(link);
    link.click();
    
    // 清理
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // 提示用户
    alert('政策文件已开始下载！\n\n文件名：' + fileName + '\n\n您可以：\n• 在浏览器中打开查看\n• 使用浏览器打印功能保存为PDF\n• 直接打印纸质版');
}
