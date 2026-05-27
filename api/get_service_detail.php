<?php
require_once '../config/database.php';

$id = $_GET['id'] ?? 0;

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("SELECT * FROM service_items WHERE id = ? AND status = 1");
    $stmt->execute([$id]);
    $service = $stmt->fetch();
    
    if ($service) {
        $service['materials'] = json_decode($service['materials'], true);
        $service['process'] = json_decode($service['process'], true);
        $service['name'] = $service['item_name'];
        jsonResponse(true, ['service' => $service]);
    } else {
        jsonResponse(false, [], '服务不存在');
    }
} catch (Exception $e) {
    jsonResponse(false, [], '获取服务详情失败');
}
?>
