<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, [], '请求方法错误');
}

$userId = $_SESSION['user_id'];
$orderId = intval($_POST['order_id'] ?? 0);
$efficiencyScore = intval($_POST['efficiency_score'] ?? 0);
$attitudeScore = intval($_POST['attitude_score'] ?? 0);
$overallScore = intval($_POST['overall_score'] ?? 0);
$comment = trim($_POST['comment'] ?? '');

if (!$orderId) {
    jsonResponse(false, [], '参数错误');
}

try {
    $pdo = getDBConnection();

    $stmt = $pdo->prepare("SELECT id FROM evaluations WHERE user_id = ? AND order_id = ?");
    $stmt->execute([$userId, $orderId]);
    if ($stmt->fetch()) {
        jsonResponse(false, [], '您已评价过该工单');
    }

    $stmt = $pdo->prepare("INSERT INTO evaluations (user_id, order_id, efficiency_score, attitude_score, overall_score, comment) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$userId, $orderId, $efficiencyScore, $attitudeScore, $overallScore, $comment]);

    jsonResponse(true, [], '评价提交成功');
} catch (Exception $e) {
    jsonResponse(false, [], '提交失败：' . $e->getMessage());
}
?>
