<?php
/**
 * backend/search_donors.php — AJAX search for donors
 */
require_once 'config.php';

$q = $_GET['q'] ?? '';

if (!$q) {
    echo json_encode([]);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id, name, phone, blood_group, age, gender, address FROM users WHERE (name LIKE ? OR phone LIKE ?) AND role = 'donor' LIMIT 10");
    $stmt->execute(["%$q%", "%$q%"]);
    $donors = $stmt->fetchAll();
    
    // Add eligibility info for each donor
    require_once 'functions.php';
    foreach ($donors as &$d) {
        $elig = checkEligibility($d['id'], $pdo);
        $d['is_eligible'] = $elig['eligible'];
        $d['elig_message'] = $elig['message'];
        $d['last_donation'] = getLastDonationDate($d['id'], $pdo);
    }
    
    echo json_encode($donors);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>
