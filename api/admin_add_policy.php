<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = $_POST['title'] ?? '';
    $category = $_POST['category'] ?? '';
    $summary = $_POST['summary'] ?? '';
    $content = $_POST['content'] ?? '';
    $publish_date = $_POST['publish_date'] ?? date('Y-m-d');
    $department = $_POST['department'] ?? '';
    
    if (empty($title) || empty($category) || empty($content)) {
        jsonResponse(false, [], '请填写完整信息');
    }
    
    try {
        $pdo = getDBConnection();
        
        $stmt = $pdo->prepare("
            INSERT INTO policies 
            (title, category, summary, content, publish_date, department, status) 
            VALUES (?, ?, ?, ?, ?, ?, 1)
        ");
        
        $stmt->execute([
            $title,
            $category,
            $summary,
            $content,
            $publish_date,
            $department
        ]);
        
        jsonResponse(true, ['id' => $pdo->lastInsertId()], '政策发布成功');
    } catch (Exception $e) {
        jsonResponse(false, [], '发布失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
