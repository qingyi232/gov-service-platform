// 登录页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const userForm = document.getElementById('userLoginForm');
    const adminForm = document.getElementById('adminLoginForm');

    // 标签切换
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            if (this.dataset.type === 'user') {
                userForm.style.display = 'block';
                adminForm.style.display = 'none';
            } else {
                userForm.style.display = 'none';
                adminForm.style.display = 'block';
            }
        });
    });

    // 用户登录
    userForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        login('user', formData);
    });

    // 管理员登录
    adminForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        login('admin', formData);
    });

    // 验证码刷新
    document.getElementById('captchaImg')?.addEventListener('click', function() {
        this.src = 'captcha.php?' + new Date().getTime();
    });
});

// 登录函数
function login(type, formData) {
    fetch(`api/login.php?type=${type}`, {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('服务器响应异常: ' + response.status);
        }
        return response.text();
    })
    .then(text => {
        try {
            return JSON.parse(text);
        } catch (e) {
            console.error('服务器返回非JSON内容:', text);
            throw new Error('服务器返回格式异常');
        }
    })
    .then(data => {
        if (data.success) {
            if (type === 'admin') {
                alert('登录成功！');
                window.location.href = 'admin/index.html';
            } else {
                if (data.data && data.data.user) {
                    localStorage.setItem('userInfo', JSON.stringify(data.data.user));
                    setTimeout(() => {
                        const basePath = window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/'));
                        window.location.href = basePath + '/index.html';
                    }, 200);
                } else {
                    alert('登录成功，但无法获取用户信息');
                    window.location.href = 'index.html';
                }
            }
        } else {
            alert(data.message || '登录失败');
            if (type === 'admin') {
                document.getElementById('captchaImg').src = 'captcha.php?' + Date.now();
            }
        }
    })
    .catch(error => {
        console.error('登录失败:', error);
        alert('登录失败：' + error.message);
    });
}
