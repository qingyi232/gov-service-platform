<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '未登录');
}

$id = $_POST['id'] ?? 0;
$title = $_POST['title'] ?? '';
$content = $_POST['content'] ?? '';
$status = $_POST['status'] ?? 1;

if (!$title) {
    jsonResponse(false, [], '标题不能为空');
}

try {
    $pdo = getDBConnection();
    
    if ($id > 0) {
        // 更新
        $stmt = $pdo->prepare("
            UPDATE notices 
            SET title = ?, content = ?, status = ?
            WHERE id = ?
        ");
        $stmt->execute([$title, $content, $status, $id]);
    } else {
        // 新增
        $stmt = $pdo->prepare("
            INSERT INTO notices (title, content, status) 
            VALUES (?, ?, ?)
        ");
        $stmt->execute([$title, $content, $status]);
    }
    
    jsonResponse(true, [], '保存成功');
} catch (Exception $e) {
    jsonResponse(false, [], '保存失败：' . $e->getMessage());
}
?>
