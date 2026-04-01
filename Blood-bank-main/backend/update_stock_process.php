<?php
/**
 * backend/update_stock_process.php — Manual inventory update using mysqli
 */
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'admin') {
        header("Location: ../frontend/pages/login.php?error=Access denied");
        exit;
    }

    $blood_group = $_POST['blood_group'] ?? '';
    $units       = (int)($_POST['units'] ?? 0);

    if (!$blood_group) {
        header("Location: ../frontend/admin/manage_stock.php?error=Missing blood group");
        exit;
    }

    try {
        $stmt = $conn->prepare("UPDATE blood_inventory SET units_available = ? WHERE blood_group = ?");
        $stmt->bind_param("is", $units, $blood_group);
        
        if ($stmt->execute()) {
            header("Location: ../frontend/admin/manage_stock.php?success=Stock updated for $blood_group");
            exit;
        } else {
            throw new Exception($stmt->error);
        }
    } catch (Exception $e) {
        header("Location: ../frontend/admin/manage_stock.php?error=Update failed: " . $e->getMessage());
        exit;
    }
}
?>
