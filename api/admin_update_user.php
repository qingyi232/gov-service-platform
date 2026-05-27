<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;
$real_name = $_POST['real_name'] ?? '';
$phone = $_POST['phone'] ?? '';
$user_type = $_POST['user_type'] ?? 'resident';
$village = $_POST['village'] ?? '';
$status = $_POST['status'] ?? 1;

if (!$id || !$real_name || !$phone) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("
        UPDATE users 
        SET real_name = ?, phone = ?, user_type = ?, village = ?, status = ?
        WHERE id = ?
    ");
    $stmt->execute([$real_name, $phone, $user_type, $village, $status, $id]);
    
    jsonResponse(true, [], '更新成功');
} catch (Exception $e) {
    jsonResponse(false, [], '更新失败：' . $e->getMessage());
}
?>
