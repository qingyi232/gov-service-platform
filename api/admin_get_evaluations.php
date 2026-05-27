<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    
    $stmt = $pdo->query("
        SELECT 
            e.id, e.item_name, e.efficiency_score, e.attitude_score, 
            e.overall_score, e.comment, e.created_at,
            u.real_name as user_name, u.phone as user_phone
        FROM evaluations e
        LEFT JOIN users u ON e.user_id = u.id
        ORDER BY e.created_at DESC
    ");
    
    $evaluations = $stmt->fetchAll();
    
    // 计算统计数据
    $stats = [
        'total_count' => count($evaluations),
        'avg_efficiency' => 0,
        'avg_attitude' => 0,
        'avg_overall' => 0
    ];
    
    if (count($evaluations) > 0) {
        $total_efficiency = 0;
        $total_attitude = 0;
        $total_overall = 0;
        
        foreach ($evaluations as $eval) {
            $total_efficiency += $eval['efficiency_score'];
            $total_attitude += $eval['attitude_score'];
            $total_overall += $eval['overall_score'];
        }
        
        $stats['avg_efficiency'] = round($total_efficiency / count($evaluations), 2);
        $stats['avg_attitude'] = round($total_attitude / count($evaluations), 2);
        $stats['avg_overall'] = round($total_overall / count($evaluations), 2);
    }
    
    jsonResponse(true, [
        'evaluations' => $evaluations,
        'stats' => $stats
    ]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
