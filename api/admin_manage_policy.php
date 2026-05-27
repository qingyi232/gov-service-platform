<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? ''; // update, delete, toggle_status
    $policy_id = $_POST['policy_id'] ?? 0;
    
    try {
        $pdo = getDBConnection();
        
        switch ($action) {
            case 'update':
                $title = $_POST['title'] ?? '';
                $category = $_POST['category'] ?? '';
                $summary = $_POST['summary'] ?? '';
                $content = $_POST['content'] ?? '';
                $department = $_POST['department'] ?? '';
                
                $stmt = $pdo->prepare("
                    UPDATE policies 
                    SET title = ?, category = ?, summary = ?, content = ?, department = ?
                    WHERE id = ?
                ");
                $stmt->execute([$title, $category, $summary, $content, $department, $policy_id]);
                jsonResponse(true, [], '更新成功');
                break;
                
            case 'delete':
                $stmt = $pdo->prepare("UPDATE policies SET status = 0 WHERE id = ?");
                $stmt->execute([$policy_id]);
                jsonResponse(true, [], '删除成功');
                break;
                
            case 'toggle_status':
                $stmt = $pdo->prepare("UPDATE policies SET status = 1 - status WHERE id = ?");
                $stmt->execute([$policy_id]);
                jsonResponse(true, [], '状态更新成功');
                break;
                
            default:
                jsonResponse(false, [], '无效的操作');
        }
    } catch (Exception $e) {
        jsonResponse(false, [], '操作失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
