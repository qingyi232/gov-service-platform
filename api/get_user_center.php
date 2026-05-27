<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

$section = $_GET['section'] ?? '';
$userId = $_SESSION['user_id'];

try {
    $pdo = getDBConnection();

    switch ($section) {
        case 'profile':
            $stmt = $pdo->prepare("SELECT id, phone, real_name, id_card, user_type, village, created_at FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            jsonResponse(true, ['user' => $user]);
            break;

        case 'appointments':
            $stmt = $pdo->prepare("SELECT * FROM appointments WHERE user_id = ? ORDER BY created_at DESC");
            $stmt->execute([$userId]);
            $appointments = $stmt->fetchAll();
            jsonResponse(true, ['appointments' => $appointments]);
            break;

        case 'orders':
            $stmt = $pdo->prepare("
                SELECT o.id, o.order_number, o.item_name, o.status, o.submit_time, 
                       o.estimated_time, o.remark, o.process_time, o.complete_time,
                       si.department
                FROM service_orders o
                LEFT JOIN service_items si ON o.item_id = si.id
                WHERE o.user_id = ? 
                ORDER BY o.submit_time DESC
            ");
            $stmt->execute([$userId]);
            $orders = $stmt->fetchAll();
            jsonResponse(true, ['orders' => $orders]);
            break;

        case 'evaluations':
            $stmt = $pdo->prepare("
                SELECT e.*, o.item_name, o.order_number
                FROM evaluations e
                LEFT JOIN service_orders o ON e.order_id = o.id
                WHERE e.user_id = ?
                ORDER BY e.created_at DESC
            ");
            $stmt->execute([$userId]);
            $evaluations = $stmt->fetchAll();
            jsonResponse(true, ['evaluations' => $evaluations]);
            break;

        case 'notices':
            $stmt = $pdo->prepare("SELECT id, title, content, created_at FROM notices WHERE status = 1 ORDER BY created_at DESC LIMIT 20");
            $stmt->execute();
            $notices = $stmt->fetchAll();
            jsonResponse(true, ['notices' => $notices]);
            break;

        default:
            jsonResponse(false, [], '未知的请求类型');
    }
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
