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

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("DELETE FROM service_items WHERE id = ?");
    $stmt->execute([$id]);
    
    jsonResponse(true, [], '删除成功');
} catch (Exception $e) {
    jsonResponse(false, [], '删除失败：' . $e->getMessage());
}
?>
