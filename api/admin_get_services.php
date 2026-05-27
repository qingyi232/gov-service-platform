<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->query("
        SELECT id, item_name, item_type, category, time_limit, department, status, created_at 
        FROM service_items 
        ORDER BY created_at DESC
    ");
    $services = $stmt->fetchAll();
    
    // 转换类型名称
    $typeNames = [
        'personal' => '个人办事',
        'enterprise' => '企业办事',
        'livelihood' => '民生服务'
    ];
    
    foreach ($services as &$service) {
        $service['type_name'] = $typeNames[$service['item_type']] ?? '未知';
    }
    
    jsonResponse(true, ['services' => $services]);
} catch (Exception $e) {
    jsonResponse(false, [], '获取事项列表失败：' . $e->getMessage());
}
?>
