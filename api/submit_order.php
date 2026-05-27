<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $item_id = $_POST['item_id'] ?? 0;
    $materials = $_POST['materials'] ?? '';
    $remark = $_POST['remark'] ?? '';
    
    try {
        $pdo = getDBConnection();
        
        // 获取事项信息
        $stmt = $pdo->prepare("SELECT * FROM service_items WHERE id = ? AND status = 1");
        $stmt->execute([$item_id]);
        $item = $stmt->fetch();
        
        if (!$item) {
            jsonResponse(false, [], '服务项目不存在');
        }
        
        // 生成工单号
        $order_number = 'WD' . date('YmdHis') . rand(1000, 9999);
        
        // 插入工单
        $stmt = $pdo->prepare("
            INSERT INTO service_orders 
            (order_number, user_id, item_id, item_name, materials, status, estimated_time, remark) 
            VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
        ");
        
        $stmt->execute([
            $order_number,
            $_SESSION['user_id'],
            $item_id,
            $item['item_name'],
            $materials,
            $item['time_limit'],
            $remark
        ]);
        
        jsonResponse(true, ['order_number' => $order_number], '工单提交成功');
    } catch (Exception $e) {
        jsonResponse(false, [], '提交失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
