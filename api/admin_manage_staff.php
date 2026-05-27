<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // 获取工作人员列表
    try {
        $pdo = getDBConnection();
        $keyword = $_GET['keyword'] ?? '';
        
        $sql = "
            SELECT 
                s.id, s.username, s.real_name, s.department, s.position, 
                s.phone, s.email, s.status, s.created_at,
                r.role_name
            FROM staff s
            LEFT JOIN roles r ON s.role_id = r.id
        ";
        
        if ($keyword) {
            $sql .= " WHERE s.real_name LIKE ? OR s.username LIKE ? OR s.phone LIKE ?";
            $stmt = $pdo->prepare($sql . " ORDER BY s.created_at DESC");
            $stmt->execute(["%$keyword%", "%$keyword%", "%$keyword%"]);
        } else {
            $stmt = $pdo->prepare($sql . " ORDER BY s.created_at DESC");
            $stmt->execute();
        }
        
        $staff = $stmt->fetchAll();
        jsonResponse(true, ['staff' => $staff]);
    } catch (Exception $e) {
        jsonResponse(false, [], '查询失败：' . $e->getMessage());
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // 管理工作人员
    $action = $_POST['action'] ?? '';
    
    try {
        $pdo = getDBConnection();
        
        switch ($action) {
            case 'add':
                $username = $_POST['username'] ?? '';
                $password = $_POST['password'] ?? '';
                $real_name = $_POST['real_name'] ?? '';
                $department = $_POST['department'] ?? '';
                $position = $_POST['position'] ?? '';
                $phone = $_POST['phone'] ?? '';
                $email = $_POST['email'] ?? '';
                $role_id = $_POST['role_id'] ?? 2;
                
                if (empty($username) || empty($password) || empty($real_name)) {
                    jsonResponse(false, [], '请填写完整信息');
                }
                
                // 检查用户名是否已存在
                $stmt = $pdo->prepare("SELECT id FROM staff WHERE username = ?");
                $stmt->execute([$username]);
                if ($stmt->fetch()) {
                    jsonResponse(false, [], '用户名已存在');
                }
                
                $stmt = $pdo->prepare("
                    INSERT INTO staff 
                    (username, password, real_name, department, position, phone, email, role_id, status) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
                ");
                
                $stmt->execute([
                    $username, md5($password), $real_name, $department, 
                    $position, $phone, $email, $role_id
                ]);
                
                jsonResponse(true, ['id' => $pdo->lastInsertId()], '添加成功');
                break;
                
            case 'update':
                $staff_id = $_POST['staff_id'] ?? 0;
                $real_name = $_POST['real_name'] ?? '';
                $department = $_POST['department'] ?? '';
                $position = $_POST['position'] ?? '';
                $phone = $_POST['phone'] ?? '';
                $email = $_POST['email'] ?? '';
                $role_id = $_POST['role_id'] ?? 2;
                
                $stmt = $pdo->prepare("
                    UPDATE staff 
                    SET real_name = ?, department = ?, position = ?, phone = ?, email = ?, role_id = ?
                    WHERE id = ?
                ");
                
                $stmt->execute([
                    $real_name, $department, $position, $phone, $email, $role_id, $staff_id
                ]);
                
                jsonResponse(true, [], '更新成功');
                break;
                
            case 'reset_password':
                $staff_id = $_POST['staff_id'] ?? 0;
                $new_password = md5('123456'); // 默认密码
                
                $stmt = $pdo->prepare("UPDATE staff SET password = ? WHERE id = ?");
                $stmt->execute([$new_password, $staff_id]);
                
                jsonResponse(true, [], '密码已重置为：123456');
                break;
                
            case 'toggle_status':
                $staff_id = $_POST['staff_id'] ?? 0;
                $stmt = $pdo->prepare("UPDATE staff SET status = 1 - status WHERE id = ?");
                $stmt->execute([$staff_id]);
                jsonResponse(true, [], '状态更新成功');
                break;
                
            case 'delete':
                $staff_id = $_POST['staff_id'] ?? 0;
                // 不能删除自己
                if ($staff_id == $_SESSION['admin_id']) {
                    jsonResponse(false, [], '不能删除自己');
                }
                $stmt = $pdo->prepare("UPDATE staff SET status = 0 WHERE id = ?");
                $stmt->execute([$staff_id]);
                jsonResponse(true, [], '删除成功');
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
