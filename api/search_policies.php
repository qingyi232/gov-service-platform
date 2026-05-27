<?php
require_once '../config/database.php';

$keyword = $_GET['keyword'] ?? '';

if (empty($keyword)) {
    jsonResponse(false, [], '请输入搜索关键词');
}

try {
    $pdo = getDBConnection();
    $searchTerm = '%' . $keyword . '%';
    
    $stmt = $pdo->prepare("SELECT id, title, category, summary, publish_date FROM policies WHERE (title LIKE ? OR summary LIKE ? OR content LIKE ?) AND status = 1 ORDER BY publish_date DESC LIMIT 50");
    $stmt->execute([$searchTerm, $searchTerm, $searchTerm]);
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
    jsonResponse(false, [], '搜索失败');
}
?>
