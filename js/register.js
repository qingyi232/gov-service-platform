// 注册页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const sendSmsBtn = document.getElementById('sendSmsBtn');
    let countdown = 60;
    let timer = null;

    // 发送验证码
    sendSmsBtn.addEventListener('click', function() {
        const phone = document.querySelector('input[name="phone"]').value;
        
        if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
            alert('请输入正确的手机号');
            return;
        }

        // 发送验证码请求
        fetch('api/send_sms.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({phone: phone})
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // 演示模式：直接显示验证码
                alert('验证码已发送（演示模式）\n\n您的验证码是：' + data.data.code + '\n\n请在输入框中填写此验证码');
                console.log('验证码：', data.data.code);
                startCountdown();
            } else {
                alert('发送失败：' + data.message);
            }
        })
        .catch(error => {
            console.error('发送失败:', error);
            alert('发送失败，请稍后重试');
        });
    });

    // 倒计时
    function startCountdown() {
        sendSmsBtn.disabled = true;
        timer = setInterval(() => {
            countdown--;
            sendSmsBtn.textContent = `${countdown}秒后重试`;
            
            if (countdown <= 0) {
                clearInterval(timer);
                sendSmsBtn.disabled = false;
                sendSmsBtn.textContent = '获取验证码';
                countdown = 60;
            }
        }, 1000);
    }

    // 注册表单提交
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        
        // 验证密码
        if (password !== confirmPassword) {
            alert('两次输入的密码不一致');
            return;
        }
        
        if (password.length < 6 || password.length > 20) {
            alert('密码长度应为6-20位');
            return;
        }
        
        // 验证身份证
        const idCard = formData.get('idCard');
        if (!/^\d{17}[\dXx]$/.test(idCard)) {
            alert('请输入正确的身份证号');
            return;
        }
        
        // 提交注册
        fetch('api/register.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('注册成功！');
                window.location.href = 'login.html';
            } else {
                alert('注册失败：' + data.message);
            }
        })
        .catch(error => {
            console.error('注册失败:', error);
            alert('注册失败，请稍后重试');
        });
    });
});
