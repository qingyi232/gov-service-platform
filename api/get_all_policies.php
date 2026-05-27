<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->query("SELECT id, title, category, publish_date, department, views, status, created_at FROM policies ORDER BY created_at DESC");
    $policies = $stmt->fetchAll();
    
    $categoryNames = [
        'agriculture' => '涉农政策',
        'tourism' => '文旅政策',
        'business' => '营商政策',
        'livelihood' => '民生政策',
        'other' => '其他政策'
    ];
    
    foreach ($policies as &$policy) {
        $policy['category_name'] = $categoryNames[$policy['category']] ?? '其他';
    }
    
    jsonResponse(true, ['policies' => $policies]);
} catch (Exception $e) {
    jsonResponse(false, [], '获取政策列表失败');
}
?>
