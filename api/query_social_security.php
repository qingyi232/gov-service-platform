<?php
session_start();
require_once '../config/database.php';

$idCard = $_GET['id_card'] ?? '';

if (empty($idCard)) {
    jsonResponse(false, [], '请输入身份证号');
}

// 验证用户登录
if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    
    // 验证身份证是否属于当前用户
    $stmt = $pdo->prepare("SELECT real_name FROM users WHERE id = ? AND id_card = ?");
    $stmt->execute([$_SESSION['user_id'], $idCard]);
    $user = $stmt->fetch();
    
    if (!$user) {
        jsonResponse(false, [], '身份证号不匹配');
    }
    
    // 模拟社保查询结果（实际应用中应对接社保系统API）
    $info = [
        'name' => $user['real_name'],
        'status' => '正常缴费',
        'total_months' => rand(60, 240),
        'account_balance' => number_format(rand(10000, 80000), 2)
    ];
    
    jsonResponse(true, ['info' => $info]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败');
}
?>
