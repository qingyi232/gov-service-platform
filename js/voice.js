// 语音查询模块 - 基于 Web Speech API
(function() {
    var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    var isSupported = !!SpeechRecognition;
    var activeBtn = null;
    var recognition = null;

    if (isSupported) {
        recognition = new SpeechRecognition();
        recognition.lang = 'zh-CN';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onresult = function(event) {
            var transcript = '';
            for (var i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            if (activeBtn && activeBtn._targetInput) {
                activeBtn._targetInput.value = transcript;
                activeBtn._targetInput.dispatchEvent(new Event('input'));
            }
            if (event.results[event.results.length - 1].isFinal && activeBtn) {
                stopVoice(activeBtn);
                if (activeBtn._onComplete) activeBtn._onComplete(transcript);
            }
        };

        recognition.onerror = function(event) {
            if (activeBtn) stopVoice(activeBtn);
            if (event.error === 'not-allowed') {
                alert('请允许浏览器使用麦克风权限');
            } else if (event.error === 'no-speech') {
                alert('未检测到语音，请再试一次');
            }
        };

        recognition.onend = function() {
            if (activeBtn) stopVoice(activeBtn);
        };
    }

    function startVoice(btn) {
        if (!isSupported) {
            alert('您的浏览器不支持语音识别，请使用 Chrome 浏览器');
            return;
        }
        if (activeBtn) {
            recognition.stop();
            stopVoice(activeBtn);
        }
        activeBtn = btn;
        btn.classList.add('voice-active');
        btn.title = '正在录音...点击停止';
        btn.querySelector('.voice-label').textContent = '录音中...';
        try {
            recognition.start();
        } catch (e) {
            stopVoice(btn);
        }
    }

    function stopVoice(btn) {
        btn.classList.remove('voice-active');
        btn.title = '点击语音输入';
        btn.querySelector('.voice-label').textContent = '语音';
        if (activeBtn === btn) activeBtn = null;
    }

    window.createVoiceButton = function(targetInput, onComplete) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'voice-btn';
        btn.title = '点击语音输入';
        btn.setAttribute('aria-label', '语音输入');
        btn.innerHTML = '<span class="voice-icon">&#127908;</span><span class="voice-label">语音</span>';
        btn._targetInput = targetInput;
        btn._onComplete = onComplete || null;

        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (btn.classList.contains('voice-active')) {
                recognition.stop();
                stopVoice(btn);
            } else {
                startVoice(btn);
            }
        });

        return btn;
    };

    window.isVoiceSupported = function() { return isSupported; };
})();
