<?php
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $realName = $_POST['realName'] ?? '';
    $idCard = $_POST['idCard'] ?? '';
    $phone = $_POST['phone'] ?? '';
    $smsCode = $_POST['smsCode'] ?? '';
    $password = $_POST['password'] ?? '';
    
    // 验证必填项
    if (empty($realName) || empty($idCard) || empty($phone) || empty($password)) {
        jsonResponse(false, [], '请填写完整信息');
    }
    
    // 验证身份证格式
    if (!preg_match('/^\d{17}[\dXx]$/', $idCard)) {
        jsonResponse(false, [], '身份证号格式不正确');
    }
    
    // 验证手机号格式
    if (!preg_match('/^1[3-9]\d{9}$/', $phone)) {
        jsonResponse(false, [], '手机号格式不正确');
    }
    
    // 验证密码长度
    if (strlen($password) < 6 || strlen($password) > 20) {
        jsonResponse(false, [], '密码长度应为6-20位');
    }
    
    try {
        $pdo = getDBConnection();
        
        // 检查身份证是否已注册
        $stmt = $pdo->prepare("SELECT id FROM users WHERE id_card = ?");
        $stmt->execute([$idCard]);
        if ($stmt->fetch()) {
            jsonResponse(false, [], '该身份证号已注册');
        }
        
        // 检查手机号是否已注册
        $stmt = $pdo->prepare("SELECT id FROM users WHERE phone = ?");
        $stmt->execute([$phone]);
        if ($stmt->fetch()) {
            jsonResponse(false, [], '该手机号已注册');
        }
        
        // 插入用户数据
        $hashedPassword = md5($password);
        $stmt = $pdo->prepare("INSERT INTO users (real_name, id_card, phone, password, user_type, status) VALUES (?, ?, ?, ?, 'resident', 1)");
        $stmt->execute([$realName, $idCard, $phone, $hashedPassword]);
        
        jsonResponse(true, ['user_id' => $pdo->lastInsertId()], '注册成功');
    } catch (Exception $e) {
        jsonResponse(false, [], '注册失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
