<?php
require_once '../config/database.php';

$id = $_GET['id'] ?? 0;

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("SELECT * FROM policies WHERE id = ? AND status = 1");
    $stmt->execute([$id]);
    $policy = $stmt->fetch();
    
    if ($policy) {
        // 更新浏览次数
        $updateStmt = $pdo->prepare("UPDATE policies SET views = views + 1 WHERE id = ?");
        $updateStmt->execute([$id]);
        
        $categoryNames = [
            'agriculture' => '涉农政策',
            'tourism' => '文旅政策',
            'business' => '营商政策',
            'livelihood' => '民生政策',
            'other' => '其他政策'
        ];
        $policy['category_name'] = $categoryNames[$policy['category']] ?? '其他';
        
        jsonResponse(true, ['policy' => $policy]);
    } else {
        jsonResponse(false, [], '政策不存在');
    }
} catch (Exception $e) {
    jsonResponse(false, [], '获取政策详情失败');
}
?>
