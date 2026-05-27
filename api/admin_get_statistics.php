<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    $type = $_GET['type'] ?? 'overview';
    
    switch ($type) {
        case 'overview':
            // 综合统计
            $stats = [];
            
            // 用户统计
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM users WHERE status = 1");
            $stats['total_users'] = $stmt->fetch()['total'];
            
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM users WHERE DATE(created_at) = CURDATE()");
            $stats['today_new_users'] = $stmt->fetch()['total'];
            
            // 工单统计
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM service_orders");
            $stats['total_orders'] = $stmt->fetch()['total'];
            
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM service_orders WHERE status = 'pending'");
            $stats['pending_orders'] = $stmt->fetch()['total'];
            
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM service_orders WHERE status = 'processing'");
            $stats['processing_orders'] = $stmt->fetch()['total'];
            
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM service_orders WHERE status = 'completed'");
            $stats['completed_orders'] = $stmt->fetch()['total'];
            
            // 政策统计
            $stmt = $pdo->query("SELECT COUNT(*) as total FROM policies WHERE status = 1");
            $stats['total_policies'] = $stmt->fetch()['total'];
            
            $stmt = $pdo->query("SELECT SUM(views) as total FROM policies");
            $stats['total_policy_views'] = $stmt->fetch()['total'] ?? 0;
            
            // 反馈统计 - 兼容两种表名
            $stats['total_feedbacks'] = 0;
            $stats['pending_feedbacks'] = 0;
            try {
                $stmt = $pdo->query("SELECT COUNT(*) as total FROM feedbacks");
                $stats['total_feedbacks'] = $stmt->fetch()['total'];
                $stmt = $pdo->query("SELECT COUNT(*) as total FROM feedbacks WHERE status = 'pending'");
                $stats['pending_feedbacks'] = $stmt->fetch()['total'];
            } catch (Exception $e) {
                try {
                    $stmt = $pdo->query("SELECT COUNT(*) as total FROM feedback");
                    $stats['total_feedbacks'] = $stmt->fetch()['total'];
                    $stmt = $pdo->query("SELECT COUNT(*) as total FROM feedback WHERE status = 'pending'");
                    $stats['pending_feedbacks'] = $stmt->fetch()['total'];
                } catch (Exception $e2) {}
            }
            
            // 评价统计
            $stats['total_evaluations'] = 0;
            $stats['avg_satisfaction'] = 0;
            try {
                $stmt = $pdo->query("SELECT COUNT(*) as total FROM evaluations");
                $stats['total_evaluations'] = $stmt->fetch()['total'];
                
                $stmt = $pdo->query("SELECT AVG(overall_score) as avg FROM evaluations");
                $avgScore = $stmt->fetch()['avg'];
                $stats['avg_satisfaction'] = $avgScore ? round($avgScore, 2) : 0;
            } catch (Exception $e) {}
            
            jsonResponse(true, ['stats' => $stats]);
            break;
            
        case 'orders':
            // 工单统计
            $stmt = $pdo->query("
                SELECT 
                    DATE(submit_time) as date,
                    COUNT(*) as count
                FROM service_orders
                WHERE submit_time >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY DATE(submit_time)
                ORDER BY date DESC
            ");
            $orderTrend = $stmt->fetchAll();
            
            $stmt = $pdo->query("
                SELECT 
                    status,
                    COUNT(*) as count,
                    CASE status
                        WHEN 'pending' THEN '待处理'
                        WHEN 'processing' THEN '处理中'
                        WHEN 'completed' THEN '已完成'
                        WHEN 'rejected' THEN '已驳回'
                    END as status_text
                FROM service_orders
                GROUP BY status
            ");
            $orderStatus = $stmt->fetchAll();
            
            jsonResponse(true, [
                'order_trend' => $orderTrend,
                'order_status' => $orderStatus
            ]);
            break;
            
        case 'users':
            // 用户统计
            $stmt = $pdo->query("
                SELECT 
                    DATE(created_at) as date,
                    COUNT(*) as count
                FROM users
                WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date DESC
            ");
            $userTrend = $stmt->fetchAll();
            
            $stmt = $pdo->query("
                SELECT 
                    user_type,
                    COUNT(*) as count,
                    CASE user_type
                        WHEN 'resident' THEN '居民'
                        WHEN 'enterprise' THEN '企业'
                        WHEN 'individual' THEN '个体工商户'
                    END as type_text
                FROM users
                WHERE status = 1
                GROUP BY user_type
            ");
            $userTypes = $stmt->fetchAll();
            
            jsonResponse(true, [
                'user_trend' => $userTrend,
                'user_types' => $userTypes
            ]);
            break;
            
        case 'policies':
            // 政策统计
            $stmt = $pdo->query("
                SELECT 
                    category,
                    COUNT(*) as count,
                    CASE category
                        WHEN 'agriculture' THEN '涉农政策'
                        WHEN 'tourism' THEN '文旅政策'
                        WHEN 'business' THEN '营商政策'
                        WHEN 'livelihood' THEN '民生政策'
                    END as category_text
                FROM policies
                WHERE status = 1
                GROUP BY category
            ");
            $policyCategories = $stmt->fetchAll();
            
            $stmt = $pdo->query("
                SELECT 
                    id, title, views, publish_date
                FROM policies
                WHERE status = 1
                ORDER BY views DESC
                LIMIT 10
            ");
            $topPolicies = $stmt->fetchAll();
            
            jsonResponse(true, [
                'policy_categories' => $policyCategories,
                'top_policies' => $topPolicies
            ]);
            break;
            
        case 'evaluations':
            // 评价统计
            $stmt = $pdo->query("
                SELECT 
                    DATE(created_at) as date,
                    AVG(efficiency_score) as avg_efficiency,
                    AVG(attitude_score) as avg_attitude,
                    AVG(overall_score) as avg_overall
                FROM evaluations
                WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date DESC
            ");
            $evaluationTrend = $stmt->fetchAll();
            
            jsonResponse(true, ['evaluation_trend' => $evaluationTrend]);
            break;
            
        default:
            jsonResponse(false, [], '无效的统计类型');
    }
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
