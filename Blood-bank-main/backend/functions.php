<?php
/**
 * backend/functions.php — Reusable logic using mysqli
 */

/**
 * Fetch detailed user information
 */
function getUserDetails($conn, $user_id) {
    $stmt = $conn->prepare("SELECT name, email, phone, address, blood_group, age, gender, created_at FROM users WHERE id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    return $stmt->get_result()->fetch_assoc();
}

/**
 * Get total units of blood donated by a specific user
 */
function getTotalDonations($conn, $user_id) {
    $stmt = $conn->prepare("SELECT COUNT(*) AS total_donations FROM donations WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_assoc();
    return $result['total_donations'] ?? 0;
}

/**
 * Get the date of the most recent donation
 */
function getLastDonationDate($conn, $user_id) {
    $stmt = $conn->prepare("SELECT MAX(donation_date) AS last_donation FROM donations WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_assoc();
    return $result['last_donation'] ?? null;
}

/**
 * Calculate lives saved (example formula: donations × 3)
 */
function calculateLivesSaved($total_donations) {
    return $total_donations * 3;
}

/**
 * Check if a donor is eligible (eligible if last donation is NULL or >= 90 days ago)
 */
function checkEligibility($last_donation_date) {
    if (!$last_donation_date) {
        return [
            'eligible' => true,
            'message'  => 'Eligible to Donate'
        ];
    }
    
    $last_date = new DateTime($last_donation_date);
    $today     = new DateTime();
    $diff      = $today->diff($last_date)->days;
    
    if ($diff >= 90) {
        return [
            'eligible' => true,
            'message'  => 'Eligible to Donate'
        ];
    } else {
        $days_left = 90 - $diff;
        return [
            'eligible' => false,
            'message'  => "You can donate after $days_left days"
        ];
    }
}

/**
 * Get availability of a specific blood group
 */
function getBloodStock($conn, $blood_group) {
    $stmt = $conn->prepare("SELECT units_available FROM blood_inventory WHERE blood_group = ?");
    $stmt->bind_param("s", $blood_group);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_assoc();
    return $result['units_available'] ?? 0;
}

/**
 * Update stock level for a blood group (+ for donation, - for request)
 */
function updateBloodInventory($conn, $blood_group, $units) {
    $stmt = $conn->prepare("UPDATE blood_inventory SET units_available = units_available + ? WHERE blood_group = ?");
    $stmt->bind_param("is", $units, $blood_group);
    return $stmt->execute();
}
?>
