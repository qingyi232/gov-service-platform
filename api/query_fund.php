<?php
session_start();
require_once '../config/database.php';

$account = $_GET['account'] ?? '';

if (empty($account)) {
    jsonResponse(false, [], '请输入公积金账号');
}

// 验证用户登录
if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    // 模拟公积金查询结果（实际应用中应对接公积金系统API）
    $info = [
        'balance' => number_format(rand(20000, 150000), 2),
        'monthly_deposit' => number_format(rand(500, 3000), 2),
        'status' => '正常缴存'
    ];
    
    jsonResponse(true, ['info' => $info]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败');
}
?>
