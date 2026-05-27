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
    
    // 兼容 feedbacks 和 feedback 表名
    $deleted = false;
    try {
        $stmt = $pdo->prepare("DELETE FROM feedbacks WHERE id = ?");
        $stmt->execute([$id]);
        if ($stmt->rowCount() > 0) $deleted = true;
    } catch (Exception $e) {}
    
    if (!$deleted) {
        $stmt = $pdo->prepare("DELETE FROM feedback WHERE id = ?");
        $stmt->execute([$id]);
    }
    
    jsonResponse(true, [], '删除成功');
} catch (Exception $e) {
    jsonResponse(false, [], '删除失败：' . $e->getMessage());
}
?>
