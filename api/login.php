<?php
session_start();
require_once '../config/database.php';

$type = $_GET['type'] ?? 'user';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, [], '请求方法错误');
}

try {
    $pdo = getDBConnection();
    
    if ($type === 'admin') {
        $username = $_POST['adminUsername'] ?? '';
        $password = $_POST['adminPassword'] ?? '';
        $captcha = $_POST['captcha'] ?? '';
        
        if (strtolower($captcha) !== strtolower($_SESSION['captcha'] ?? '')) {
            jsonResponse(false, [], '验证码错误');
        }
        
        $stmt = $pdo->prepare("SELECT * FROM staff WHERE username = ? AND status = 1");
        $stmt->execute([$username]);
        $staff = $stmt->fetch();
        
        if ($staff && md5($password) === $staff['password']) {
            $_SESSION['admin_id'] = $staff['id'];
            $_SESSION['admin_name'] = $staff['real_name'];
            $_SESSION['role_id'] = $staff['role_id'];
            jsonResponse(true, ['redirect' => 'admin/index.html'], '登录成功');
        } else {
            jsonResponse(false, [], '用户名或密码错误');
        }
    } else {
        $username = $_POST['username'] ?? '';
        $password = $_POST['password'] ?? '';
        
        $stmt = $pdo->prepare("SELECT * FROM users WHERE (phone = ? OR id_card = ?) AND status = 1");
        $stmt->execute([$username, $username]);
        $user = $stmt->fetch();
        
        if ($user && md5($password) === $user['password']) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['real_name'];
            
            unset($user['password']);
            jsonResponse(true, ['user' => $user], '登录成功');
        } else {
            jsonResponse(false, [], '用户名或密码错误');
        }
    }
} catch (Exception $e) {
    jsonResponse(false, [], '登录失败：' . $e->getMessage());
}
?>
