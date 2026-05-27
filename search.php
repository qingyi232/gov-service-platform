<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>搜索结果 - 周口店镇政务服务便民平台</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <header class="header">
        <div class="container">
            <div class="logo">
                <h1>周口店镇政务服务便民平台</h1>
            </div>
            <nav class="nav">
                <ul>
                    <li><a href="index.html">首页</a></li>
                    <li><a href="service.html">办事服务</a></li>
                    <li><a href="policy.html">政策查询</a></li>
                    <li><a href="feedback.html">互动反馈</a></li>
                    <li><a href="tools.html">便民辅助</a></li>
                </ul>
            </nav>
            <div class="user-actions">
                <a href="login.html" class="btn-login">登录</a>
                <a href="register.html" class="btn-register">注册</a>
                <button id="elderModeBtn">长辈模式</button>
            </div>
        </div>
    </header>

    <main class="main-content">
        <div class="container">
            <h2>搜索结果</h2>
            
            <!-- 搜索框 -->
            <div class="search-section">
                <div class="search-box">
                    <input type="text" id="searchInput" placeholder="请输入搜索关键词">
                    <button id="searchBtn">搜索</button>
                </div>
            </div>

            <!-- 搜索结果 -->
            <div class="search-results" id="searchResults">
                <p>正在搜索...</p>
            </div>
        </div>
    </main>

    <footer class="footer">
        <div class="container">
            <p>&copy; 2026 周口店镇政务服务便民平台 版权所有</p>
        </div>
    </footer>

    <script src="js/main.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const urlParams = new URLSearchParams(window.location.search);
            const keyword = urlParams.get('keyword');
            
            if (keyword) {
                document.getElementById('searchInput').value = keyword;
                performSearch(keyword);
            }
            
            document.getElementById('searchBtn').addEventListener('click', function() {
                const newKeyword = document.getElementById('searchInput').value.trim();
                if (newKeyword) {
                    performSearch(newKeyword);
                }
            });
        });

        function performSearch(keyword) {
            const resultsDiv = document.getElementById('searchResults');
            resultsDiv.innerHTML = '<p>正在搜索...</p>';
            
            // 搜索政策和服务
            Promise.all([
                fetch(`api/search_policies.php?keyword=${encodeURIComponent(keyword)}`).then(r => r.json()),
                fetch(`api/get_services.php?type=personal`).then(r => r.json())
            ]).then(([policyData, serviceData]) => {
                let html = '';
                let hasResults = false;
                
                // 显示政策结果
                if (policyData.success && policyData.data.policies && policyData.data.policies.length > 0) {
                    hasResults = true;
                    html += '<h3>相关政策（' + policyData.data.policies.length + '）</h3><div class="result-list">';
                    policyData.data.policies.forEach(policy => {
                        html += `
                            <div class="result-item">
                                <h4><a href="policy.html?id=${policy.id}">${policy.title}</a></h4>
                                <p>${policy.summary || '暂无摘要'}</p>
                                <span class="result-meta">${policy.category_name} | ${policy.publish_date}</span>
                            </div>
                        `;
                    });
                    html += '</div>';
                }
                
                // 显示服务结果（简单过滤）
                if (serviceData.success && serviceData.data.services) {
                    const filteredServices = serviceData.data.services.filter(s => 
                        s.name.includes(keyword) || s.description.includes(keyword)
                    );
                    
                    if (filteredServices.length > 0) {
                        hasResults = true;
                        html += '<h3>相关服务（' + filteredServices.length + '）</h3><div class="result-list">';
                        filteredServices.forEach(service => {
                            html += `
                                <div class="result-item">
                                    <h4><a href="service.html">${service.name}</a></h4>
                                    <p>${service.description}</p>
                                </div>
                            `;
                        });
                        html += '</div>';
                    }
                }
                
                if (!hasResults) {
                    html = '<p style="text-align:center;padding:40px 0;color:#999;">未找到与"' + keyword + '"相关的结果</p>';
                }
                
                resultsDiv.innerHTML = html;
            }).catch(error => {
                console.error('搜索失败:', error);
                resultsDiv.innerHTML = '<p style="text-align:center;padding:40px 0;color:#999;">搜索失败，请稍后重试</p>';
            });
        }
    </script>
</body>
</html>
