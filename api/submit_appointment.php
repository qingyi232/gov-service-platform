<?php
session_start();
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_SESSION['user_id'])) {
        jsonResponse(false, [], '请先登录');
    }
    
    $action = $_POST['action'] ?? 'create';
    
    if ($action === 'cancel') {
        $id = intval($_POST['id'] ?? 0);
        if (!$id) {
            jsonResponse(false, [], '参数错误');
        }
        try {
            $pdo = getDBConnection();
            $stmt = $pdo->prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'pending'");
            $stmt->execute([$id, $_SESSION['user_id']]);
            if ($stmt->rowCount() > 0) {
                jsonResponse(true, [], '预约已取消');
            } else {
                jsonResponse(false, [], '无法取消该预约（可能已确认或已取消）');
            }
        } catch (Exception $e) {
            jsonResponse(false, [], '取消失败：' . $e->getMessage());
        }
    } else {
        $serviceType = $_POST['serviceType'] ?? '';
        $date = $_POST['date'] ?? '';
        $time = $_POST['time'] ?? '';
        
        if (empty($serviceType) || empty($date) || empty($time)) {
            jsonResponse(false, [], '请填写完整的预约信息');
        }
        
        try {
            $pdo = getDBConnection();
            $appointmentNumber = 'AP' . date('YmdHis') . rand(1000, 9999);
            $stmt = $pdo->prepare("INSERT INTO appointments (appointment_number, user_id, service_type, appointment_date, appointment_time, status) VALUES (?, ?, ?, ?, ?, 'pending')");
            $stmt->execute([$appointmentNumber, $_SESSION['user_id'], $serviceType, $date, $time]);
            jsonResponse(true, ['appointment_number' => $appointmentNumber], '预约成功');
        } catch (Exception $e) {
            jsonResponse(false, [], '预约失败：' . $e->getMessage());
        }
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
