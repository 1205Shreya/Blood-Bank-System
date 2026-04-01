<?php
/**
 * backend/update_profile_process.php — Handle profile updates using mysqli
 */
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_SESSION['user_id'])) {
        header("Location: ../frontend/pages/login.php");
        exit;
    }

    $user_id     = $_SESSION['user_id'];
    $name        = $_POST['name'] ?? '';
    $phone       = $_POST['phone'] ?? '';
    $blood_group = $_POST['blood_group'] ?? '';
    $address     = $_POST['address'] ?? '';
    $age         = (int)($_POST['age'] ?? 0);
    $gender      = $_POST['gender'] ?? '';

    if (empty($name)) {
        header("Location: ../frontend/donor/profile.php?error=Name is required");
        exit;
    }

    try {
        $stmt = $conn->prepare("UPDATE users SET name = ?, phone = ?, blood_group = ?, address = ?, age = ?, gender = ? WHERE id = ?");
        $stmt->bind_param("ssssisi", $name, $phone, $blood_group, $address, $age, $gender, $user_id);
        
        if ($stmt->execute()) {
            $_SESSION['user_name'] = $name; // Update session name
            header("Location: ../frontend/donor/profile.php?success=Profile updated successfully");
            exit;
        } else {
            throw new Exception($stmt->error);
        }
    } catch (Exception $e) {
        header("Location: ../frontend/donor/profile.php?error=Update failed: " . $e->getMessage());
        exit;
    }
}
?>
