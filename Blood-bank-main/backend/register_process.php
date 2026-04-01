<?php
/**
 * backend/register_process.php — Handle user registration using mysqli
 */
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name        = $_POST['name'] ?? '';
    $email       = $_POST['email'] ?? '';
    $password    = $_POST['password'] ?? '';
    $phone       = $_POST['phone'] ?? '';
    $blood_group = $_POST['blood_group'] ?? '';
    $address     = $_POST['address'] ?? '';
    $age         = (int)($_POST['age'] ?? 0);
    $gender      = $_POST['gender'] ?? '';

    // Simple validation
    if (empty($name) || empty($email) || empty($password)) {
        header("Location: ../frontend/pages/register.php?error=Name, Email, and Password are required");
        exit;
    }

    // Password hashing
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);

    try {
        // Check if email already exists
        $checkStmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
        $checkStmt->bind_param("s", $email);
        $checkStmt->execute();
        if ($checkStmt->get_result()->num_rows > 0) {
            header("Location: ../frontend/pages/register.php?error=Email already registered");
            exit;
        }

        // Insert new user
        $stmt = $conn->prepare("INSERT INTO users (name, email, password, phone, blood_group, address, age, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssssis", $name, $email, $hashed_password, $phone, $blood_group, $address, $age, $gender);
        
        if ($stmt->execute()) {
            $_SESSION['user_id']   = $stmt->insert_id;
            $_SESSION['user_name'] = $name;
            $_SESSION['user_role'] = 'donor'; // Default role
            
            header("Location: ../frontend/donor/dashboard.php");
            exit;
        } else {
            throw new Exception($stmt->error);
        }
    } catch (Exception $e) {
        header("Location: ../frontend/pages/register.php?error=Registration failed: " . $e->getMessage());
        exit;
    }
}
?>
