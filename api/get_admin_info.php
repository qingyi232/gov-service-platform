<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("SELECT id, username, real_name, department, position FROM staff WHERE id = ?");
    $stmt->execute([$_SESSION['admin_id']]);
    $admin = $stmt->fetch();
    
    if ($admin) {
        jsonResponse(true, ['admin' => $admin]);
    } else {
        jsonResponse(false, [], '管理员信息不存在');
    }
} catch (Exception $e) {
    jsonResponse(false, [], '获取信息失败');
}
?>
