<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;
$title = $_POST['title'] ?? '';
$category = $_POST['category'] ?? '';
$department = $_POST['department'] ?? '';
$summary = $_POST['summary'] ?? '';
$status = $_POST['status'] ?? 1;

if (!$id || !$title) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("
        UPDATE policies 
        SET title = ?, category = ?, department = ?, summary = ?, status = ?
        WHERE id = ?
    ");
    $stmt->execute([$title, $category, $department, $summary, $status, $id]);
    
    jsonResponse(true, [], '更新成功');
} catch (Exception $e) {
    jsonResponse(false, [], '更新失败：' . $e->getMessage());
}
?>
