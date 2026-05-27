<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // 获取反馈列表
    try {
        $pdo = getDBConnection();
        $status = $_GET['status'] ?? 'all';
        
        $sql = "
            SELECT 
                f.id, f.contact_name, f.contact_phone, f.feedback_type, 
                f.content, f.status, f.reply, f.created_at,
                u.real_name as user_name,
                CASE f.feedback_type
                    WHEN 'complaint' THEN '投诉'
                    WHEN 'suggestion' THEN '建议'
                    WHEN 'consultation' THEN '咨询'
                    WHEN 'praise' THEN '表扬'
                END as type_text,
                CASE f.status
                    WHEN 'pending' THEN '待处理'
                    WHEN 'processing' THEN '处理中'
                    WHEN 'completed' THEN '已完成'
                END as status_text
            FROM feedbacks f
            LEFT JOIN users u ON f.user_id = u.id
        ";
        
        if ($status !== 'all') {
            $sql .= " WHERE f.status = ?";
            $stmt = $pdo->prepare($sql . " ORDER BY f.created_at DESC");
            $stmt->execute([$status]);
        } else {
            $stmt = $pdo->prepare($sql . " ORDER BY f.created_at DESC");
            $stmt->execute();
        }
        
        $feedbacks = $stmt->fetchAll();
        jsonResponse(true, ['feedbacks' => $feedbacks]);
    } catch (Exception $e) {
        jsonResponse(false, [], '查询失败');
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // 处理反馈
    $feedback_id = $_POST['feedback_id'] ?? 0;
    $action = $_POST['action'] ?? '';
    $reply = $_POST['reply'] ?? '';
    
    try {
        $pdo = getDBConnection();
        
        switch ($action) {
            case 'reply':
                $stmt = $pdo->prepare("
                    UPDATE feedbacks 
                    SET status = 'completed', reply = ?, updated_at = NOW()
                    WHERE id = ?
                ");
                $stmt->execute([$reply, $feedback_id]);
                jsonResponse(true, [], '回复成功');
                break;
                
            case 'process':
                $stmt = $pdo->prepare("UPDATE feedbacks SET status = 'processing' WHERE id = ?");
                $stmt->execute([$feedback_id]);
                jsonResponse(true, [], '已标记为处理中');
                break;
                
            default:
                jsonResponse(false, [], '无效的操作');
        }
    } catch (Exception $e) {
        jsonResponse(false, [], '操作失败');
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
