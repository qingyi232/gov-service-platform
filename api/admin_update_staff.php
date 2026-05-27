<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;
$real_name = $_POST['real_name'] ?? '';
$department = $_POST['department'] ?? '';
$position = $_POST['position'] ?? '';
$phone = $_POST['phone'] ?? '';
$status = $_POST['status'] ?? 1;

if (!$id || !$real_name) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("
        UPDATE staff 
        SET real_name = ?, department = ?, position = ?, phone = ?, status = ?
        WHERE id = ?
    ");
    $stmt->execute([$real_name, $department, $position, $phone, $status, $id]);
    
    jsonResponse(true, [], '更新成功');
} catch (Exception $e) {
    jsonResponse(false, [], '更新失败：' . $e->getMessage());
}
?>
