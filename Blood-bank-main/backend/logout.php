<?php
/**
 * backend/logout.php — Handle user logout
 */
session_start();
session_unset();
session_destroy();
header("Location: ../frontend/pages/login.php");
exit;
?>
