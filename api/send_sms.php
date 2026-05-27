<?php
session_start();
require_once '../config/database.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $phone = $data['phone'] ?? '';
    
    if (!preg_match('/^1[3-9]\d{9}$/', $phone)) {
        jsonResponse(false, [], '手机号格式不正确');
    }
    
    // 生成6位验证码
    $code = sprintf('%06d', rand(0, 999999));
    
    // 保存到session（实际应用中应该发送短信）
    $_SESSION['sms_code'] = $code;
    $_SESSION['sms_phone'] = $phone;
    $_SESSION['sms_time'] = time();
    
    // 模拟发送短信（实际应用中调用短信API）
    // 这里仅做演示，实际部署时需要接入真实短信服务
    
    jsonResponse(true, ['code' => $code], '验证码已发送（演示模式：' . $code . '）');
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
