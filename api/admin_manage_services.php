<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // 获取服务事项列表
    try {
        $pdo = getDBConnection();
        $type = $_GET['type'] ?? 'all';
        
        $sql = "
            SELECT 
                id, item_name, item_type, description, conditions, 
                materials, process, time_limit, department, status, created_at,
                CASE item_type
                    WHEN 'personal' THEN '个人办事'
                    WHEN 'enterprise' THEN '企业办事'
                    WHEN 'livelihood' THEN '民生服务'
                END as type_text
            FROM service_items
        ";
        
        if ($type !== 'all') {
            $sql .= " WHERE item_type = ?";
            $stmt = $pdo->prepare($sql . " ORDER BY created_at DESC");
            $stmt->execute([$type]);
        } else {
            $stmt = $pdo->prepare($sql . " ORDER BY created_at DESC");
            $stmt->execute();
        }
        
        $services = $stmt->fetchAll();
        jsonResponse(true, ['services' => $services]);
    } catch (Exception $e) {
        jsonResponse(false, [], '查询失败：' . $e->getMessage());
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // 管理服务事项
    $action = $_POST['action'] ?? '';
    
    try {
        $pdo = getDBConnection();
        
        switch ($action) {
            case 'add':
                $item_name = $_POST['item_name'] ?? '';
                $item_type = $_POST['item_type'] ?? '';
                $description = $_POST['description'] ?? '';
                $conditions = $_POST['conditions'] ?? '';
                $materials = $_POST['materials'] ?? '';
                $process = $_POST['process'] ?? '';
                $time_limit = $_POST['time_limit'] ?? '';
                $department = $_POST['department'] ?? '';
                
                if (empty($item_name) || empty($item_type)) {
                    jsonResponse(false, [], '请填写完整信息');
                }
                
                $stmt = $pdo->prepare("
                    INSERT INTO service_items 
                    (item_name, item_type, description, conditions, materials, process, time_limit, department, status) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
                ");
                
                $stmt->execute([
                    $item_name, $item_type, $description, $conditions, 
                    $materials, $process, $time_limit, $department
                ]);
                
                jsonResponse(true, ['id' => $pdo->lastInsertId()], '添加成功');
                break;
                
            case 'update':
                $service_id = $_POST['service_id'] ?? 0;
                $item_name = $_POST['item_name'] ?? '';
                $item_type = $_POST['item_type'] ?? '';
                $description = $_POST['description'] ?? '';
                $conditions = $_POST['conditions'] ?? '';
                $materials = $_POST['materials'] ?? '';
                $process = $_POST['process'] ?? '';
                $time_limit = $_POST['time_limit'] ?? '';
                $department = $_POST['department'] ?? '';
                
                $stmt = $pdo->prepare("
                    UPDATE service_items 
                    SET item_name = ?, item_type = ?, description = ?, conditions = ?, 
                        materials = ?, process = ?, time_limit = ?, department = ?
                    WHERE id = ?
                ");
                
                $stmt->execute([
                    $item_name, $item_type, $description, $conditions, 
                    $materials, $process, $time_limit, $department, $service_id
                ]);
                
                jsonResponse(true, [], '更新成功');
                break;
                
            case 'delete':
                $service_id = $_POST['service_id'] ?? 0;
                $stmt = $pdo->prepare("UPDATE service_items SET status = 0 WHERE id = ?");
                $stmt->execute([$service_id]);
                jsonResponse(true, [], '删除成功');
                break;
                
            case 'toggle_status':
                $service_id = $_POST['service_id'] ?? 0;
                $stmt = $pdo->prepare("UPDATE service_items SET status = 1 - status WHERE id = ?");
                $stmt->execute([$service_id]);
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
