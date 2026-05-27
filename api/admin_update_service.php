<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;
$item_name = $_POST['item_name'] ?? '';
$item_type = $_POST['item_type'] ?? '';
$department = $_POST['department'] ?? '';
$time_limit = $_POST['time_limit'] ?? '';
$status = $_POST['status'] ?? 1;

if (!$id || !$item_name) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("
        UPDATE service_items 
        SET item_name = ?, item_type = ?, department = ?, time_limit = ?, status = ?
        WHERE id = ?
    ");
    $stmt->execute([$item_name, $item_type, $department, $time_limit, $status, $id]);
    
    jsonResponse(true, [], '更新成功');
} catch (Exception $e) {
    jsonResponse(false, [], '更新失败：' . $e->getMessage());
}
?>
