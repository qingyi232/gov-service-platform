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
$realName = trim($_POST['real_name'] ?? '');
$idCard = trim($_POST['id_card'] ?? '');
$village = trim($_POST['village'] ?? '');

if (empty($realName)) {
    jsonResponse(false, [], '请输入真实姓名');
}

if (empty($idCard) || strlen($idCard) !== 18) {
    jsonResponse(false, [], '请输入正确的18位身份证号');
}

try {
    $pdo = getDBConnection();
    $stmt = $pdo->prepare("UPDATE users SET real_name = ?, id_card = ?, village = ? WHERE id = ?");
    $stmt->execute([$realName, $idCard, $village, $userId]);

    $stmt2 = $pdo->prepare("SELECT id, phone, real_name, id_card, user_type, village FROM users WHERE id = ?");
    $stmt2->execute([$userId]);
    $user = $stmt2->fetch();

    jsonResponse(true, ['user' => $user], '实名认证信息更新成功');
} catch (Exception $e) {
    jsonResponse(false, [], '更新失败：' . $e->getMessage());
}
?>
