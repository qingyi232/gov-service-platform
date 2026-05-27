<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;
$role_name = $_POST['role_name'] ?? '';
$description = $_POST['description'] ?? '';

if (!$id || !$role_name) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("
        UPDATE roles 
        SET role_name = ?, description = ?
        WHERE id = ?
    ");
    $stmt->execute([$role_name, $description, $id]);
    
    jsonResponse(true, [], '更新成功');
} catch (Exception $e) {
    jsonResponse(false, [], '更新失败：' . $e->getMessage());
}
?>
