<?php
/**
 * backend/login_process.php — Handle user login using mysqli
 */
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email    = $_POST['email'] ?? '';
    $password = $_POST['password'] ?? '';

    if (empty($email) || empty($password)) {
        header("Location: ../frontend/pages/login.php?error=Email and Password are required");
        exit;
    }

    try {
        $stmt = $conn->prepare("SELECT id, name, password, role FROM users WHERE email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $user = $stmt->get_result()->fetch_assoc();

        if ($user && password_verify($password, $user['password'])) {
            // Success: Initialize session
            $_SESSION['user_id']   = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_role'] = $user['role'];
            
            // Debug check (will be removed later)
            // echo "Logged in as ID: " . $_SESSION['user_id'];
            
            // Redirect based on role
            if ($user['role'] === 'admin') {
                header("Location: ../frontend/admin/dashboard.php");
            } elseif ($user['role'] === 'staff') {
                header("Location: ../frontend/staff/staff_dashboard.php");
            } else {
                header("Location: ../frontend/donor/dashboard.php");
            }
            exit;
        } else {
            header("Location: ../frontend/pages/login.php?error=Invalid email or password");
            exit;
        }
    } catch (Exception $e) {
        header("Location: ../frontend/pages/login.php?error=Login failed: " . $e->getMessage());
        exit;
    }
}
?>
