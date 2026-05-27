<?php
require_once '../config/database.php';

$category = $_GET['category'] ?? 'all';
$limit = $_GET['limit'] ?? 20;

try {
    $pdo = getDBConnection();
    
    if ($category === 'all') {
        $stmt = $pdo->prepare("SELECT id, title, category, summary, publish_date FROM policies WHERE status = 1 ORDER BY publish_date DESC LIMIT ?");
        $stmt->execute([(int)$limit]);
    } else {
        $stmt = $pdo->prepare("SELECT id, title, category, summary, publish_date FROM policies WHERE category = ? AND status = 1 ORDER BY publish_date DESC LIMIT ?");
        $stmt->execute([$category, (int)$limit]);
    }
    
    $policies = $stmt->fetchAll();
    
    // 添加分类名称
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
