<?php
session_start();
session_destroy();
jsonResponse(true, [], '退出成功');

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
