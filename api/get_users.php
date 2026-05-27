<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->query("SELECT id, real_name, phone, user_type, village, status, created_at FROM users ORDER BY created_at DESC");
    $users = $stmt->fetchAll();
    
    jsonResponse(true, ['users' => $users]);
} catch (Exception $e) {
    jsonResponse(false, [], '获取用户列表失败');
}
?>
