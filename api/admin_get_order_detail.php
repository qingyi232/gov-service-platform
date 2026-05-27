<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_GET['id'] ?? 0;

if (!$id) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("
        SELECT 
            o.*,
            u.real_name as user_name,
            u.phone as user_phone,
            u.id_card as user_id_card,
            u.village as user_village,
            s.real_name as staff_name,
            s.phone as staff_phone,
            si.description as service_description,
            si.conditions as service_conditions,
            si.materials as required_materials,
            si.process as service_process,
            si.time_limit as service_time_limit,
            si.department as service_department
        FROM service_orders o
        LEFT JOIN users u ON o.user_id = u.id
        LEFT JOIN staff s ON o.staff_id = s.id
        LEFT JOIN service_items si ON o.item_id = si.id
        WHERE o.id = ?
    ");
    $stmt->execute([$id]);
    $order = $stmt->fetch();
    
    if (!$order) {
        jsonResponse(false, [], '工单不存在');
    }
    
    jsonResponse(true, ['order' => $order]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
