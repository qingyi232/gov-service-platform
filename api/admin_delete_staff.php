<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;

if (!$id) {
    jsonResponse(false, [], '参数错误');
}

// 不能删除自己
if ($id == $_SESSION['admin_id']) {
    jsonResponse(false, [], '不能删除当前登录的管理员');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("DELETE FROM staff WHERE id = ?");
    $stmt->execute([$id]);
    
    jsonResponse(true, [], '删除成功');
} catch (Exception $e) {
    jsonResponse(false, [], '删除失败：' . $e->getMessage());
}
?>
