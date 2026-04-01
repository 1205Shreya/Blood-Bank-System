<?php
/**
 * frontend/donor/donation_history.php — Donation history using mysqli
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: ../pages/login.php");
    exit;
}

$user_id = $_SESSION['user_id'];
$user    = getUserDetails($conn, $user_id);

// Fetch donation history
$query = "SELECT * FROM donations WHERE user_id = ? ORDER BY donation_date DESC";
$stmt = $conn->prepare($query);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
$donations = $result->fetch_all(MYSQLI_ASSOC);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Donation History – LifeFlow</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
  <style>
    .donor-sidebar { width:240px; min-height:100vh; background:#1e1e2e; position:fixed; left:0; top:0; z-index:100; display:flex; flex-direction:column; }
    .donor-main { margin-left:240px; min-height:100vh; background:#f9fafb; }
    @media(max-width:768px){ .donor-sidebar{display:none} .donor-main{margin-left:0} }
  </style>
</head>
<body>
<div class="app-wrapper">
  <aside class="donor-sidebar">
    <div class="sidebar-brand"><div class="logo-text">LifeFlow</div><div class="logo-sub">Donor Portal</div></div>
    <nav class="sidebar-nav">
      <a href="dashboard.php"  class="sidebar-link"><i class="fas fa-gauge"></i> My Dashboard</a>
      <a href="donation_history.php" class="sidebar-link active"><i class="fas fa-history"></i> Donation History</a>
      <a href="profile.php"   class="sidebar-link"><i class="fas fa-user-pen"></i> Update Profile</a>
      <a href="../pages/find_blood.php" class="sidebar-link"><i class="fas fa-tint"></i> Find Blood</a>
      <a href="../../backend/logout.php" class="sidebar-link text-danger"><i class="fas fa-right-from-bracket"></i> Logout</a>
    </nav>
    <div class="sidebar-footer"><div class="sidebar-user-name"><?php echo htmlspecialchars($user['name'] ?? 'User'); ?></div><div class="sidebar-user-role">Donor</div></div>
  </aside>

  <div class="donor-main">
    <div class="topbar"><div class="topbar-title"><i class="fas fa-history me-2 text-danger"></i>My Donation History</div></div>
    <div class="page-content">
      <div class="table-card">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Date</th>
                <th>Units</th>
                <th>Blood Group</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <?php if (empty($donations)): ?>
                <tr><td colspan="5" class="text-center text-muted py-4">No donation records found.</td></tr>
              <?php else: foreach($donations as $i => $d): ?>
                <tr>
                  <td><?php echo $i + 1; ?></td>
                  <td class="fw-600"><?php echo date('d M Y', strtotime($d['donation_date'])); ?></td>
                  <td><?php echo $d['units']; ?> Unit(s)</td>
                  <td><span class="badge-blood"><?php echo htmlspecialchars($user['blood_group'] ?? '—'); ?></span></td>
                  <td><span class="badge-status badge-passed"><?php echo htmlspecialchars($d['status'] ?? 'Completed'); ?></span></td>
                </tr>
              <?php endforeach; endif; ?>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>
