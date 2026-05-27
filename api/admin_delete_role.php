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
    
    // 检查是否有人员使用此角色
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM staff WHERE role_id = ?");
    $stmt->execute([$id]);
    $result = $stmt->fetch();
    
    if ($result['count'] > 0) {
        jsonResponse(false, [], '该角色正在使用中，无法删除');
    }
    
    $stmt = $pdo->prepare("DELETE FROM roles WHERE id = ?");
    $stmt->execute([$id]);
    
    jsonResponse(true, [], '删除成功');
} catch (Exception $e) {
    jsonResponse(false, [], '删除失败：' . $e->getMessage());
}
?>
