<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

// 检查是否为超级管理员
$pdo = getDBConnection();
$stmt = $pdo->prepare("SELECT role_id FROM staff WHERE id = ?");
$stmt->execute([$_SESSION['admin_id']]);
$admin = $stmt->fetch();

if ($admin['role_id'] != 1) {
    jsonResponse(false, [], '只有超级管理员可以管理角色权限');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    
    try {
        switch ($action) {
            case 'add':
                $role_name = $_POST['role_name'] ?? '';
                $description = $_POST['description'] ?? '';
                $permissions = $_POST['permissions'] ?? '';
                
                if (empty($role_name)) {
                    jsonResponse(false, [], '请填写角色名称');
                }
                
                $stmt = $pdo->prepare("
                    INSERT INTO roles (role_name, description, permissions) 
                    VALUES (?, ?, ?)
                ");
                
                $stmt->execute([$role_name, $description, $permissions]);
                jsonResponse(true, ['id' => $pdo->lastInsertId()], '添加成功');
                break;
                
            case 'update':
                $role_id = $_POST['role_id'] ?? 0;
                $role_name = $_POST['role_name'] ?? '';
                $description = $_POST['description'] ?? '';
                $permissions = $_POST['permissions'] ?? '';
                
                // 不能修改超级管理员角色
                if ($role_id == 1) {
                    jsonResponse(false, [], '不能修改超级管理员角色');
                }
                
                $stmt = $pdo->prepare("
                    UPDATE roles 
                    SET role_name = ?, description = ?, permissions = ?
                    WHERE id = ?
                ");
                
                $stmt->execute([$role_name, $description, $permissions, $role_id]);
                jsonResponse(true, [], '更新成功');
                break;
                
            case 'delete':
                $role_id = $_POST['role_id'] ?? 0;
                
                // 不能删除超级管理员和普通管理员角色
                if ($role_id <= 2) {
                    jsonResponse(false, [], '不能删除系统默认角色');
                }
                
                // 检查是否有人员使用此角色
                $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM staff WHERE role_id = ?");
                $stmt->execute([$role_id]);
                $count = $stmt->fetch()['count'];
                
                if ($count > 0) {
                    jsonResponse(false, [], '该角色下还有工作人员，无法删除');
                }
                
                $stmt = $pdo->prepare("DELETE FROM roles WHERE id = ?");
                $stmt->execute([$role_id]);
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
