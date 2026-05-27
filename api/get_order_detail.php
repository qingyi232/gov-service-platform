<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

$order_number = $_GET['order_number'] ?? '';

if (!$order_number) {
    jsonResponse(false, [], '参数错误：缺少工单号');
}

try {
    $pdo = getDBConnection();
    $user_id = $_SESSION['user_id'];
    
    $stmt = $pdo->prepare("
        SELECT 
            o.id, o.order_number, o.item_name, o.status, o.materials,
            o.submit_time, o.process_time, o.complete_time, 
            o.estimated_time, o.remark,
            si.conditions, si.materials as required_materials, 
            si.process, si.time_limit, si.department, si.description,
            s.real_name as staff_name, s.phone as staff_phone
        FROM service_orders o
        LEFT JOIN service_items si ON o.item_id = si.id
        LEFT JOIN staff s ON o.staff_id = s.id
        WHERE o.order_number = ? AND o.user_id = ?
    ");
    $stmt->execute([$order_number, $user_id]);
    $order = $stmt->fetch();
    
    if (!$order) {
        jsonResponse(false, [], '工单不存在或无权查看');
    }
    
    jsonResponse(true, ['order' => $order]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败，请稍后重试');
}
?>
