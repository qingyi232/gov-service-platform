<?php
require_once '../config/database.php';

$type = $_GET['type'] ?? 'personal';

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("SELECT id, item_name as name, description FROM service_items WHERE item_type = ? AND status = 1 ORDER BY id DESC");
    $stmt->execute([$type]);
    $services = $stmt->fetchAll();
    
    jsonResponse(true, ['services' => $services]);
} catch (Exception $e) {
    jsonResponse(false, [], '获取服务列表失败');
}
?>
