<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

$id = $_POST['id'] ?? $_POST['order_id'] ?? 0;
$action = $_POST['action'] ?? '';
$remark = $_POST['remark'] ?? '';

if (!$id || !$action) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    
    switch ($action) {
        case 'accept':
            // 接受处理
            $stmt = $pdo->prepare("
                UPDATE service_orders 
                SET status = 'processing', staff_id = ?, process_time = NOW()
                WHERE id = ?
            ");
            $stmt->execute([$_SESSION['admin_id'], $id]);
            break;
            
        case 'complete':
            // 完成
            $stmt = $pdo->prepare("
                UPDATE service_orders 
                SET status = 'completed', complete_time = NOW(), remark = ?
                WHERE id = ?
            ");
            $stmt->execute([$remark, $id]);
            break;
            
        case 'reject':
            // 驳回
            $stmt = $pdo->prepare("
                UPDATE service_orders 
                SET status = 'rejected', remark = ?
                WHERE id = ?
            ");
            $stmt->execute([$remark, $id]);
            break;
            
        default:
            jsonResponse(false, [], '无效的操作');
            return;
    }
    
    jsonResponse(true, [], '处理成功');
} catch (Exception $e) {
    jsonResponse(false, [], '处理失败：' . $e->getMessage());
}
?>
