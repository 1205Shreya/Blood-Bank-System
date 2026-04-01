<?php
/**
 * backend/config.php — Database connection using mysqli
 */

// Database credentials for XAMPP default
$host     = 'localhost';
$user     = 'root';
$pass     = '';
$dbname   = 'blood_bank';

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Start session if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
?>
