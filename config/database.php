<?php
// 数据库配置文件
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'root');
define('DB_NAME', 'zkd_gov_service');
define('DB_CHARSET', 'utf8mb4');

// 创建数据库连接（自动尝试常见密码）
function getDBConnection() {
    static $cachedPdo = null;
    if ($cachedPdo !== null) {
        return $cachedPdo;
    }
    
    $passwords = [DB_PASS, '', '123456', 'mysql', 'admin'];
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];
    
    $pdo = null;
    $lastError = '';
    
    foreach ($passwords as $pass) {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";charset=" . DB_CHARSET;
            $pdo = new PDO($dsn, DB_USER, $pass, $options);
            break;
        } catch (PDOException $e) {
            $lastError = $e->getMessage();
            $pdo = null;
        }
    }
    
    if ($pdo === null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'data' => [],
            'message' => '数据库连接失败，请检查MySQL服务是否启动。错误：' . $lastError
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
    
    try {
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci");
        $pdo->exec("USE `" . DB_NAME . "`");
        autoInitTables($pdo);
    } catch (PDOException $e) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'data' => [],
            'message' => '数据库初始化失败：' . $e->getMessage()
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
    
    $cachedPdo = $pdo;
    return $pdo;
}

// 自动初始化核心表
function autoInitTables($pdo) {
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    if (in_array('users', $tables)) {
        $count = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
        if ($count > 0) {
            return;
        }
    }
    
    $sqlFile = __DIR__ . '/../database/init.sql';
    if (file_exists($sqlFile)) {
        $sql = file_get_contents($sqlFile);
        $sql = preg_replace('/--.*$/m', '', $sql);
        $statements = array_filter(array_map('trim', explode(';', $sql)));
        foreach ($statements as $stmt) {
            if (!empty($stmt)) {
                try {
                    $pdo->exec($stmt);
                } catch (PDOException $e) {
                    // 跳过非致命错误（如表/数据已存在）
                }
            }
        }
    }
}

// 响应JSON
function jsonResponse($success, $data = [], $message = '') {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => $success,
        'data' => $data,
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
?>
