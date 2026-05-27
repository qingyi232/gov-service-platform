<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

try {
    $pdo = getDBConnection();
    
    // 兼容 feedbacks 和 feedback 表名
    $feedbacks = [];
    try {
        $stmt = $pdo->query("
            SELECT 
                f.id, f.feedback_type,
                f.content, f.status, f.reply, f.created_at as submit_time,
                u.real_name as user_name, u.phone as user_phone,
                s.real_name as staff_name
            FROM feedbacks f
            LEFT JOIN users u ON f.user_id = u.id
            LEFT JOIN staff s ON f.staff_id = s.id
            ORDER BY f.created_at DESC
        ");
        $feedbacks = $stmt->fetchAll();
        // 生成 feedback_number
        foreach ($feedbacks as &$fb) {
            $fb['feedback_number'] = 'FB' . str_pad($fb['id'], 6, '0', STR_PAD_LEFT);
        }
        unset($fb);
    } catch (Exception $e) {
        $stmt = $pdo->query("
            SELECT 
                f.id, f.feedback_number, f.feedback_type, f.consult_type,
                f.content, f.contact, f.status, f.reply, f.submit_time, f.reply_time,
                u.real_name as user_name, u.phone as user_phone,
                s.real_name as staff_name
            FROM feedback f
            LEFT JOIN users u ON f.user_id = u.id
            LEFT JOIN staff s ON f.staff_id = s.id
            ORDER BY f.submit_time DESC
        ");
        $feedbacks = $stmt->fetchAll();
    }
    
    // 转换类型名称
    $typeNames = [
        'consult' => '咨询',
        'suggestion' => '建议',
        'complaint' => '投诉'
    ];
    
    $statusNames = [
        'pending' => '待处理',
        'processing' => '处理中',
        'completed' => '已完成'
    ];
    
    foreach ($feedbacks as &$feedback) {
        $feedback['type_name'] = $typeNames[$feedback['feedback_type']] ?? '未知';
        $feedback['status_name'] = $statusNames[$feedback['status']] ?? '未知';
    }
    
    jsonResponse(true, ['feedbacks' => $feedbacks]);
} catch (Exception $e) {
    jsonResponse(false, [], '获取反馈列表失败：' . $e->getMessage());
}
?>
