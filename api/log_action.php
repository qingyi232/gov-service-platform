<?php
// 记录操作日志的辅助函数
// 此文件被其他API文件引用，用于记录操作日志

function logAction($pdo, $log_type, $action, $description, $operator_id = null) {
    try {
        $ip_address = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        
        $stmt = $pdo->prepare("
            INSERT INTO system_logs (log_type, action, description, operator_id, ip_address) 
            VALUES (?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([$log_type, $action, $description, $operator_id, $ip_address]);
        return true;
    } catch (Exception $e) {
        return false;
    }
}

// 记录登录日志
function logLogin($pdo, $operator_id, $username, $success = true) {
    $action = $success ? '登录成功' : '登录失败';
    $description = "用户 {$username} {$action}";
    return logAction($pdo, 'login', $action, $description, $operator_id);
}

// 记录操作日志
function logOperation($pdo, $operator_id, $action, $target, $details = '') {
    $description = "操作：{$action}，目标：{$target}";
    if ($details) {
        $description .= "，详情：{$details}";
    }
    return logAction($pdo, 'operation', $action, $description, $operator_id);
}

// 记录系统日志
function logSystem($pdo, $action, $description) {
    return logAction($pdo, 'system', $action, $description, null);
}

// 记录错误日志
function logError($pdo, $action, $error_message) {
    return logAction($pdo, 'error', $action, $error_message, null);
}
?>
