<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // 获取用户列表
    try {
        $pdo = getDBConnection();
        $keyword = $_GET['keyword'] ?? '';
        
        if ($keyword) {
            $stmt = $pdo->prepare("
                SELECT id, real_name, id_card, phone, user_type, village, status, created_at
                FROM users 
                WHERE real_name LIKE ? OR phone LIKE ? OR id_card LIKE ?
                ORDER BY created_at DESC
            ");
            $stmt->execute(["%$keyword%", "%$keyword%", "%$keyword%"]);
        } else {
            $stmt = $pdo->query("
                SELECT id, real_name, id_card, phone, user_type, village, status, created_at
                FROM users 
                ORDER BY created_at DESC
                LIMIT 100
            ");
        }
        
        $users = $stmt->fetchAll();
        jsonResponse(true, ['users' => $users]);
    } catch (Exception $e) {
        jsonResponse(false, [], '查询失败');
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // 管理用户
    $action = $_POST['action'] ?? '';
    $user_id = $_POST['user_id'] ?? 0;
    
    try {
        $pdo = getDBConnection();
        
        switch ($action) {
            case 'toggle_status':
                $stmt = $pdo->prepare("UPDATE users SET status = 1 - status WHERE id = ?");
                $stmt->execute([$user_id]);
                jsonResponse(true, [], '状态更新成功');
                break;
                
            case 'reset_password':
                $new_password = md5('123456'); // 默认密码
                $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
                $stmt->execute([$new_password, $user_id]);
                jsonResponse(true, [], '密码已重置为：123456');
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
