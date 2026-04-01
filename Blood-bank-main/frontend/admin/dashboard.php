<?php
/**
 * frontend/admin/dashboard.php — Admin Dashboard using mysqli
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

// Ensure user is admin or staff
if (!isset($_SESSION['user_role']) || ($_SESSION['user_role'] !== 'admin' && $_SESSION['user_role'] !== 'staff')) {
    header("Location: ../pages/login.php?error=Access denied");
    exit;
}

// Fetch global stats
$stmt = $conn->query("SELECT COUNT(*) FROM users WHERE role = 'donor'");
$totalDonors = $stmt->fetch_row()[0] ?? 0;

$stmt = $conn->query("SELECT COUNT(*) FROM donations WHERE status = 'Completed'");
$totalDonations = $stmt->fetch_row()[0] ?? 0;

$stmt = $conn->query("SELECT SUM(units_available) FROM blood_inventory");
$totalUnits = $stmt->fetch_row()[0] ?? 0;

// Fetch recent donations
$query = "SELECT d.*, u.name, u.blood_group FROM donations d 
          JOIN users u ON d.user_id = u.id 
          ORDER BY d.donation_date DESC LIMIT 5";
$recentDonations = $conn->query($query)->fetch_all(MYSQLI_ASSOC);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Admin Dashboard – LifeFlow</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body>
<div class="app-wrapper">
  <aside class="sidebar">
    <div class="sidebar-brand"><div class="logo-text">LifeFlow</div><div class="logo-sub">Admin Panel</div></div>
    <nav class="sidebar-nav">
      <a href="dashboard.php"       class="sidebar-link active"><i class="fas fa-gauge"></i> Dashboard</a>
      <a href="manage_stock.php"    class="sidebar-link"><i class="fas fa-tint"></i> Blood Inventory</a>
      <a href="../staff/add_donation.php" class="sidebar-link"><i class="fas fa-plus-circle"></i> Add Donation</a>
      <a href="../../backend/logout.php" class="sidebar-link text-danger border-top mt-auto">
        <i class="fas fa-right-from-bracket"></i> Logout
      </a>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user-name"><?php echo htmlspecialchars($_SESSION['user_name'] ?? 'Admin'); ?></div>
      <div class="sidebar-user-role"><?php echo ucfirst($_SESSION['user_role'] ?? 'Admin'); ?></div>
    </div>
  </aside>

  <div class="main-content">
    <div class="topbar"><div class="topbar-title">Overview Dashboard</div></div>
    <div class="page-content">
      <div class="row g-4 mb-4">
        <div class="col-md-4">
            <div class="dash-card"><div class="dash-card-icon blue"><i class="fas fa-users"></i></div><div><div class="dash-card-value"><?php echo $totalDonors; ?></div><div class="dash-card-label">Total Donors</div></div></div>
        </div>
        <div class="col-md-4">
            <div class="dash-card"><div class="dash-card-icon red"><i class="fas fa-droplet"></i></div><div><div class="dash-card-value"><?php echo $totalDonations; ?></div><div class="dash-card-label">Total Donations</div></div></div>
        </div>
        <div class="col-md-4">
            <div class="dash-card"><div class="dash-card-icon green"><i class="fas fa-vial"></i></div><div><div class="dash-card-value"><?php echo $totalUnits; ?></div><div class="dash-card-label">Blood Units in Stock</div></div></div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-md-8">
            <h6 class="fw-700 mb-3">Recent Donations</h6>
            <div class="table-card">
                <div class="table-responsive">
                    <table class="table table-hover mb-0">
                        <thead><tr><th>Donor</th><th>Blood Group</th><th>Date</th><th>Units</th></tr></thead>
                        <tbody>
                            <?php if (empty($recentDonations)): ?>
                            <tr><td colspan="4" class="text-center py-4">No recent donations.</td></tr>
                            <?php else: foreach($recentDonations as $rd): ?>
                            <tr>
                                <td><?php echo htmlspecialchars($rd['name']); ?></td>
                                <td><span class="badge-blood"><?php echo htmlspecialchars($rd['blood_group']); ?></span></td>
                                <td><?php echo date('d M Y', strtotime($rd['donation_date'])); ?></td>
                                <td><?php echo $rd['units']; ?> Unit(s)</td>
                            </tr>
                            <?php endforeach; endif; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>
