<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_GET['id'] ?? 0;

if (!$id) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();
    $feedback = null;
    
    // 兼容 feedbacks 和 feedback 表名
    try {
        $stmt = $pdo->prepare("
            SELECT 
                f.*, 
                u.real_name as user_name, 
                u.phone as user_phone,
                s.real_name as staff_name
            FROM feedbacks f
            LEFT JOIN users u ON f.user_id = u.id
            LEFT JOIN staff s ON f.staff_id = s.id
            WHERE f.id = ?
        ");
        $stmt->execute([$id]);
        $feedback = $stmt->fetch();
    } catch (Exception $e) {
        $stmt = $pdo->prepare("
            SELECT 
                f.*, 
                u.real_name as user_name, 
                u.phone as user_phone,
                s.real_name as staff_name
            FROM feedback f
            LEFT JOIN users u ON f.user_id = u.id
            LEFT JOIN staff s ON f.staff_id = s.id
            WHERE f.id = ?
        ");
        $stmt->execute([$id]);
        $feedback = $stmt->fetch();
    }
    
    if (!$feedback) {
        jsonResponse(false, [], '反馈不存在');
    }
    
    jsonResponse(true, ['feedback' => $feedback]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
