<?php
/**
 * backend/add_donation_process.php — Process donation and update inventory using mysqli
 */
require_once 'config.php';
require_once 'functions.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $donor_id = (int)($_POST['donor_id'] ?? 0);
    $date     = $_POST['donation_date'] ?? date('Y-m-d');
    $units    = (int)($_POST['units'] ?? 1);
    $notes    = $_POST['notes'] ?? 'Self recorded';

    if (!$donor_id) {
        header("Location: ../frontend/donor/donate.php?error=No donor selected");
        exit;
    }

    // Begin transaction
    $conn->begin_transaction();

    try {
        // 1. Get donor blood group
        $stmt = $conn->prepare("SELECT blood_group FROM users WHERE id = ?");
        $stmt->bind_param("i", $donor_id);
        $stmt->execute();
        $blood_group = $stmt->get_result()->fetch_assoc()['blood_group'] ?? null;

        if (!$blood_group) {
            throw new Exception("Donor blood group not found");
        }

        // 2. Insert donation record
        $stmt = $conn->prepare("INSERT INTO donations (user_id, donation_date, units, notes, status) VALUES (?, ?, ?, ?, 'Completed')");
        $stmt->bind_param("isis", $donor_id, $date, $units, $notes);
        $stmt->execute();

        // 3. Update blood inventory
        updateBloodInventory($conn, $blood_group, $units);

        $conn->commit();
        header("Location: ../frontend/donor/dashboard.php?success=Donation recorded successfully!");
        exit;
    } catch (Exception $e) {
        $conn->rollback();
        header("Location: ../frontend/donor/donate.php?error=Failed to record donation: " . $e->getMessage());
        exit;
    }
}
?>
