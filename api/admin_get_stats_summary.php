<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    
    // 获取本月新增用户
    $stmt = $pdo->query("
        SELECT COUNT(*) as count 
        FROM users 
        WHERE MONTH(created_at) = MONTH(CURRENT_DATE()) 
        AND YEAR(created_at) = YEAR(CURRENT_DATE())
    ");
    $monthlyUsers = $stmt->fetch()['count'];
    
    // 获取本月办件量
    $stmt = $pdo->query("
        SELECT COUNT(*) as count 
        FROM service_orders 
        WHERE MONTH(submit_time) = MONTH(CURRENT_DATE()) 
        AND YEAR(submit_time) = YEAR(CURRENT_DATE())
    ");
    $monthlyOrders = $stmt->fetch()['count'];
    
    // 获取平均办理时长（从已完成工单计算）
    $avgTime = 0;
    try {
        $stmt = $pdo->query("
            SELECT AVG(DATEDIFF(complete_time, submit_time)) as avg_days 
            FROM service_orders 
            WHERE status = 'completed' AND complete_time IS NOT NULL
        ");
        $result = $stmt->fetch();
        $avgTime = $result['avg_days'] ? round($result['avg_days'], 1) : 3;
    } catch (Exception $e) {
        $avgTime = 3;
    }
    
    // 获取用户满意度
    $stmt = $pdo->query("
        SELECT AVG(overall_score) * 20 as avg_score 
        FROM evaluations
    ");
    $result = $stmt->fetch();
    $avgSatisfaction = $result['avg_score'] ? round($result['avg_score']) : 85;
    
    // 获取热门事项排行
    $stmt = $pdo->query("
        SELECT item_name, COUNT(*) as count 
        FROM service_orders 
        GROUP BY item_name 
        ORDER BY count DESC 
        LIMIT 5
    ");
    $hotItems = $stmt->fetchAll();
    
    // 获取部门工作量统计
    $stmt = $pdo->query("
        SELECT 
            si.department,
            COUNT(*) as total,
            ROUND(SUM(CASE WHEN so.status = 'completed' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as completion_rate
        FROM service_orders so
        LEFT JOIN service_items si ON so.item_id = si.id
        WHERE si.department IS NOT NULL
        GROUP BY si.department
        ORDER BY total DESC
        LIMIT 5
    ");
    $deptStats = $stmt->fetchAll();
    
    // 获取反馈统计 - 兼容 feedbacks 和 feedback 表名
    $feedbackStats = ['consult_count' => 0, 'suggestion_count' => 0, 'complaint_count' => 0];
    try {
        $stmt = $pdo->query("
            SELECT 
                SUM(CASE WHEN feedback_type = 'consult' OR feedback_type = 'consultation' THEN 1 ELSE 0 END) as consult_count,
                SUM(CASE WHEN feedback_type = 'suggestion' THEN 1 ELSE 0 END) as suggestion_count,
                SUM(CASE WHEN feedback_type = 'complaint' THEN 1 ELSE 0 END) as complaint_count
            FROM feedbacks
        ");
        $feedbackStats = $stmt->fetch();
    } catch (Exception $e) {
        try {
            $stmt = $pdo->query("
                SELECT 
                    SUM(CASE WHEN feedback_type = 'consult' OR feedback_type = 'consultation' THEN 1 ELSE 0 END) as consult_count,
                    SUM(CASE WHEN feedback_type = 'suggestion' THEN 1 ELSE 0 END) as suggestion_count,
                    SUM(CASE WHEN feedback_type = 'complaint' THEN 1 ELSE 0 END) as complaint_count
                FROM feedback
            ");
            $feedbackStats = $stmt->fetch();
        } catch (Exception $e2) {}
    }
    
    $data = [
        'monthly_users' => $monthlyUsers,
        'monthly_orders' => $monthlyOrders,
        'avg_time' => $avgTime,
        'avg_satisfaction' => $avgSatisfaction,
        'hot_items' => $hotItems,
        'dept_stats' => $deptStats,
        'consult_count' => $feedbackStats['consult_count'] ?? 0,
        'suggestion_count' => $feedbackStats['suggestion_count'] ?? 0,
        'complaint_count' => $feedbackStats['complaint_count'] ?? 0
    ];
    
    jsonResponse(true, $data);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
