<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_GET['id'] ?? 0;

if ($id) {
    // 获取单个用户
    try {
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
        $stmt->execute([$id]);
        $user = $stmt->fetch();
        
        if ($user) {
            jsonResponse(true, ['user' => $user]);
        } else {
            jsonResponse(false, [], '用户不存在');
        }
    } catch (Exception $e) {
        jsonResponse(false, [], '查询失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '参数错误');
}
?>
