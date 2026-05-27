<?php
session_start();
require_once '../config/database.php';

if (isset($_SESSION['admin_id']) && !empty($_SESSION['admin_id'])) {
    jsonResponse(true, ['admin_id' => $_SESSION['admin_id']]);
} else {
    jsonResponse(false, [], '未登录');
}
?>
