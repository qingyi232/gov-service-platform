// 互动反馈页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const consultSection = document.getElementById('consultSection');
    const suggestionSection = document.getElementById('suggestionSection');
    const evaluationSection = document.getElementById('evaluationSection');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            consultSection.style.display = 'none';
            suggestionSection.style.display = 'none';
            evaluationSection.style.display = 'none';
            
            const type = this.dataset.type;
            if (type === 'consult') consultSection.style.display = 'block';
            else if (type === 'suggestion') suggestionSection.style.display = 'block';
            else if (type === 'evaluation') evaluationSection.style.display = 'block';
        });
    });

    document.getElementById('consultForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitFeedback('consult', this);
    });

    document.getElementById('suggestionForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitFeedback('suggestion', this);
    });

    document.getElementById('evaluationForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitFeedback('evaluation', this);
    });

    setupRating();

    // 处理URL参数（从政策页跳转过来）
    var urlParams = new URLSearchParams(window.location.search);
    var urlType = urlParams.get('type');
    var urlPolicy = urlParams.get('policy');
    if (urlType) {
        tabBtns.forEach(function(btn) {
            if (btn.dataset.type === urlType) {
                btn.click();
            }
        });
    }
    if (urlPolicy) {
        var contentField = document.querySelector('#consultForm textarea[name="content"]');
        if (contentField) {
            contentField.value = '关于政策"' + urlPolicy + '"的咨询：\n';
            contentField.focus();
        }
    }

    // 语音咨询按钮 - 点击触发语音识别，再次点击停止
    var voiceConsultBtn = document.getElementById('voiceConsult');
    if (voiceConsultBtn) {
        voiceConsultBtn.addEventListener('click', function() {
            // 如果正在录音，停止
            if (voiceConsultBtn._recording && voiceConsultBtn._recognition) {
                voiceConsultBtn._recognition.stop();
                return;
            }

            var contentArea = document.getElementById('consultContent');
            if (!contentArea) contentArea = document.querySelector('#consultForm textarea[name="content"]');
            if (!contentArea) return;

            var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                alert('您的浏览器不支持语音识别，请使用 Chrome 浏览器，或直接在下方输入框输入文字');
                return;
            }

            var recognition = new SpeechRecognition();
            recognition.lang = 'zh-CN';
            recognition.continuous = true;
            recognition.interimResults = true;

            voiceConsultBtn.textContent = '正在录音...点击停止';
            voiceConsultBtn.style.background = '#d32f2f';
            voiceConsultBtn.style.color = '#fff';
            voiceConsultBtn.style.borderColor = '#d32f2f';
            voiceConsultBtn.style.animation = 'voice-pulse 1s ease-in-out infinite';
            voiceConsultBtn._recording = true;
            voiceConsultBtn._recognition = recognition;

            recognition.onresult = function(event) {
                var final = '', interim = '';
                for (var i = 0; i < event.results.length; i++) {
                    if (event.results[i].isFinal) {
                        final += event.results[i][0].transcript;
                    } else {
                        interim += event.results[i][0].transcript;
                    }
                }
                contentArea.value = final + interim;
            };

            function resetBtn() {
                voiceConsultBtn.innerHTML = '&#127908; 语音咨询';
                voiceConsultBtn.style.background = '';
                voiceConsultBtn.style.color = '';
                voiceConsultBtn.style.borderColor = '';
                voiceConsultBtn.style.animation = '';
                voiceConsultBtn._recording = false;
                voiceConsultBtn._recognition = null;
            }

            recognition.onend = resetBtn;
            recognition.onerror = function(event) {
                resetBtn();
                if (event.error === 'not-allowed') {
                    alert('请允许浏览器使用麦克风权限');
                } else if (event.error === 'no-speech') {
                    alert('未检测到语音，请再试一次');
                }
            };

            try { recognition.start(); } catch(e) { resetBtn(); }
        });
    }

    // 自动加载反馈记录
    loadFeedbackHistory();

    // 搜索功能
    var searchBtn = document.getElementById('historySearchBtn');
    var searchInput = document.getElementById('historySearch');
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            var keyword = searchInput.value.trim();
            loadFeedbackHistory(keyword);
        });
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                var keyword = searchInput.value.trim();
                loadFeedbackHistory(keyword);
            }
        });
    }
});

function setupRating() {
    var ratingGroups = document.querySelectorAll('.rating');
    
    ratingGroups.forEach(function(group) {
        var stars = group.querySelectorAll('.star');
        var input = group.nextElementSibling;
        
        stars.forEach(function(star) {
            star.addEventListener('click', function() {
                var value = this.dataset.value;
                input.value = value;
                
                stars.forEach(function(s) {
                    s.textContent = s.dataset.value <= value ? '★' : '☆';
                });
            });
        });
    });
}

function submitFeedback(type, form) {
    var userInfo = localStorage.getItem('userInfo');
    var user = null;
    try { user = userInfo ? JSON.parse(userInfo) : null; } catch(e) {}

    var formData = new FormData();

    if (type === 'consult') {
        var content = form.querySelector('[name="content"]').value;
        var contact = form.querySelector('[name="contact"]').value;
        formData.append('feedback_type', 'consultation');
        formData.append('content', content);
        formData.append('contact_name', user ? user.real_name : '匿名用户');
        formData.append('contact_phone', contact);
    } else if (type === 'suggestion') {
        var theme = form.querySelector('[name="theme"]').value;
        var suggestion = form.querySelector('[name="suggestion"]').value;
        var name = form.querySelector('[name="name"]').value;
        var contact = form.querySelector('[name="contact"]').value;
        formData.append('feedback_type', 'suggestion');
        formData.append('content', '[' + theme + '] ' + suggestion);
        formData.append('contact_name', name || (user ? user.real_name : '匿名用户'));
        formData.append('contact_phone', contact);
    } else if (type === 'evaluation') {
        var item = form.querySelector('[name="item"]').value;
        var efficiency = form.querySelector('[name="efficiency"]').value;
        var attitude = form.querySelector('[name="attitude"]').value;
        var overall = form.querySelector('[name="overall"]').value;
        var comment = form.querySelector('[name="comment"]').value;
        formData.append('feedback_type', 'praise');
        formData.append('content', '评价事项：' + item + '\n效率评分：' + (efficiency || '未评') + '/5\n态度评分：' + (attitude || '未评') + '/5\n总体评分：' + (overall || '未评') + '/5\n意见：' + (comment || '无'));
        formData.append('contact_name', user ? user.real_name : '匿名用户');
        formData.append('contact_phone', user ? user.phone : '');
    }

    fetch('api/submit_feedback.php', {
        method: 'POST',
        body: formData
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
        if (data.success) {
            alert(data.message || '提交成功！');
            form.reset();
            var stars = form.querySelectorAll('.star');
            stars.forEach(function(s) { s.textContent = '☆'; });
            loadFeedbackHistory();
        } else {
            alert('提交失败：' + (data.message || '请稍后重试'));
        }
    })
    .catch(function() {
        alert('提交失败，请稍后重试');
    });
}

function loadFeedbackHistory(keyword) {
    var historyList = document.getElementById('historyList');
    if (!historyList) return;

    var userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
        historyList.innerHTML = '<p style="text-align:center;color:#999;padding:30px 0;">请先登录后查看反馈记录</p>';
        return;
    }

    historyList.innerHTML = '<p style="text-align:center;color:#999;padding:30px 0;">加载中...</p>';

    var url = 'api/get_feedbacks.php';
    if (keyword) url += '?keyword=' + encodeURIComponent(keyword);

    fetch(url)
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data.success) {
                var feedbacks = data.data.feedbacks || [];
                if (feedbacks.length === 0) {
                    historyList.innerHTML = '<p style="text-align:center;color:#999;padding:30px 0;">' +
                        (keyword ? '未找到匹配的反馈记录' : '暂无反馈记录') + '</p>';
                    return;
                }
                renderFeedbackList(feedbacks);
            } else {
                historyList.innerHTML = '<p style="text-align:center;color:#999;padding:30px 0;">加载失败，请稍后重试</p>';
            }
        })
        .catch(function() {
            historyList.innerHTML = '<p style="text-align:center;color:#999;padding:30px 0;">加载失败，请稍后重试</p>';
        });
}

function renderFeedbackList(feedbacks) {
    var historyList = document.getElementById('historyList');
    var html = '';

    var typeMap = {
        'consultation': '咨询',
        'suggestion': '建议',
        'complaint': '投诉',
        'praise': '评价'
    };
    var statusMap = {
        'pending': '待处理',
        'processing': '处理中',
        'completed': '已回复'
    };
    var statusColorMap = {
        'pending': '#ff9800',
        'processing': '#2196f3',
        'completed': '#4caf50'
    };

    feedbacks.forEach(function(fb) {
        var typeName = fb.type_text || typeMap[fb.feedback_type] || '反馈';
        var statusName = fb.status_text || statusMap[fb.status] || '待处理';
        var statusColor = statusColorMap[fb.status] || '#ff9800';
        var time = fb.created_at || '';
        var content = fb.content || '';
        if (content.length > 80) content = content.substring(0, 80) + '...';

        html += '<div class="history-item">' +
            '<div class="item-header">' +
                '<span class="item-type" style="color:' + statusColor + ';font-weight:600;">[' + typeName + ']</span>' +
                '<span class="item-status" style="background:' + statusColor + '15;color:' + statusColor + ';">' + statusName + '</span>' +
            '</div>' +
            '<div class="item-content">' + content + '</div>' +
            '<div class="item-footer" style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:13px;color:#999;">' +
                '<span>' + time + '</span>' +
                (fb.reply ? '<span style="color:#4caf50;font-weight:500;">已回复</span>' : '') +
            '</div>' +
            (fb.reply ? '<div class="item-reply" style="margin-top:10px;padding:12px;background:#e8f5e9;border-radius:6px;border-left:3px solid #4caf50;font-size:14px;color:#333;">' +
                '<strong style="color:#4caf50;">官方回复：</strong>' + fb.reply +
            '</div>' : '') +
        '</div>';
    });

    historyList.innerHTML = html;
}
