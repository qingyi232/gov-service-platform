<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;
$reply = $_POST['reply'] ?? '';

if (!$id || !$reply) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    
    // 兼容 feedbacks 和 feedback 表名
    $updated = false;
    try {
        $stmt = $pdo->prepare("
            UPDATE feedbacks 
            SET reply = ?, staff_id = ?, status = 'completed', reply_time = NOW() 
            WHERE id = ?
        ");
        $stmt->execute([$reply, $_SESSION['admin_id'], $id]);
        if ($stmt->rowCount() > 0) $updated = true;
    } catch (Exception $e) {}
    
    if (!$updated) {
        $stmt = $pdo->prepare("
            UPDATE feedback 
            SET reply = ?, staff_id = ?, status = 'completed', reply_time = NOW() 
            WHERE id = ?
        ");
        $stmt->execute([$reply, $_SESSION['admin_id'], $id]);
    }
    
    jsonResponse(true, [], '回复成功');
} catch (Exception $e) {
    jsonResponse(false, [], '回复失败：' . $e->getMessage());
}
?>
