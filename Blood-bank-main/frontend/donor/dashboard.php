<?php
/**
 * frontend/donor/dashboard.php — Donor Dashboard with dynamic data
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

// Redirect to login if user is not logged in
if (!isset($_SESSION['user_id'])) {
    header("Location: ../pages/login.php");
    exit;
}

$user_id = $_SESSION['user_id'];

// Fetch user details
$user = getUserDetails($conn, $user_id);

// Fetch total donations
$totalDonations = getTotalDonations($conn, $user_id);

// Fetch last donation date
$lastDonationDate = getLastDonationDate($conn, $user_id);

// Calculate lives saved
$livesSaved = calculateLivesSaved($totalDonations);

// Check eligibility
$eligibility = checkEligibility($lastDonationDate);

// Calculate days since last donation
$daysSinceLast = "No donation yet";
if ($lastDonationDate) {
    $last = new DateTime($lastDonationDate);
    $today = new DateTime();
    $daysSinceLast = $today->diff($last)->format("%a days ago");
}

// Debug check (temporary, to be removed)
echo "User ID: " . $_SESSION['user_id'];
print_r($user);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Dashboard – LifeFlow</title>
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
    <div class="sidebar-brand">
      <div class="logo-text">LifeFlow</div>
      <div class="logo-sub">Donor Portal</div>
    </div>
    <nav class="sidebar-nav">
      <a href="dashboard.php"  class="sidebar-link active"><i class="fas fa-gauge"></i> My Dashboard</a>
      <a href="donation_history.php" class="sidebar-link"><i class="fas fa-history"></i> Donation History</a>
      <a href="profile.php"   class="sidebar-link"><i class="fas fa-user-pen"></i> Update Profile</a>
      <a href="../pages/find_blood.php" class="sidebar-link"><i class="fas fa-tint"></i> Find Blood</a>
      <div class="mt-auto"></div>
      <a href="../../backend/logout.php" id="logoutLink" class="sidebar-link text-danger border-top">
        <i class="fas fa-right-from-bracket"></i> Logout
      </a>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user-name"><?php echo htmlspecialchars($user['name'] ?? 'User'); ?></div>
      <div class="sidebar-user-role">Donor</div>
    </div>
  </aside>

  <div class="donor-main">
    <div class="topbar">
      <div class="topbar-title">Welcome back, <span class="text-danger"><?php echo htmlspecialchars($user['name'] ?? 'Friend'); ?></span></div>
    </div>

    <div class="page-content">
      <div class="row g-4 mb-4">
        <div class="col-6 col-md-3">
          <div class="dash-card">
            <div class="dash-card-icon red"><i class="fas fa-heart"></i></div>
            <div>
              <div class="dash-card-value"><?php echo $totalDonations; ?></div>
              <div class="dash-card-label">Total Donations</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="dash-card">
            <div class="dash-card-icon blue"><i class="fas fa-users"></i></div>
            <div>
              <div class="dash-card-value"><?php echo $livesSaved; ?></div>
              <div class="dash-card-label">Lives Saved</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="dash-card">
            <div class="dash-card-icon green"><i class="fas fa-calendar-check"></i></div>
            <div>
              <div class="dash-card-value" style="font-size: 1rem;"><?php echo $daysSinceLast; ?></div>
              <div class="dash-card-label">Since Last Donation</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="dash-card">
            <div class="dash-card-icon <?php echo $eligibility['eligible'] ? 'green' : 'red'; ?>">
              <i class="fas <?php echo $eligibility['eligible'] ? 'fa-check-circle' : 'fa-clock'; ?>"></i>
            </div>
            <div>
              <div class="dash-card-value" style="font-size: 0.9rem;"><?php echo $eligibility['eligible'] ? 'Eligible' : 'Ineligible'; ?></div>
              <div class="dash-card-label"><?php echo $eligibility['message']; ?></div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-md-7">
          <div class="bg-white border rounded-4 p-4 h-100">
            <h6 class="fw-bold mb-4">Your Profile Details</h6>
            <div class="row g-3">
              <div class="col-6"><p class="text-muted mb-1 small">Email</p><p class="fw-600 mb-0"><?php echo htmlspecialchars($user['email'] ?? '—'); ?></p></div>
              <div class="col-6"><p class="text-muted mb-1 small">Phone</p><p class="fw-600 mb-0"><?php echo htmlspecialchars($user['phone'] ?? '—'); ?></p></div>
              <div class="col-6"><p class="text-muted mb-1 small">Blood Group</p><span class="badge-blood"><?php echo htmlspecialchars($user['blood_group'] ?? '—'); ?></span></div>
              <div class="col-6"><p class="text-muted mb-1 small">Address</p><p class="fw-600 mb-0"><?php echo htmlspecialchars($user['address'] ?? '—'); ?></p></div>
            </div>
            <div class="mt-4">
              <a href="profile.php" class="btn btn-sm btn-outline-danger rounded-pill px-3">Update Profile</a>
            </div>
          </div>
        </div>
        <div class="col-md-5">
            <div class="bg-white border rounded-4 p-4 h-100">
                <h6 class="fw-bold mb-3">Quick Actions</h6>
                <div class="d-grid gap-2">
                    <a href="../pages/find_blood.php" class="btn btn-danger py-2 rounded-3"><i class="fas fa-tint me-2"></i> Find Blood Groups</a>
                    <a href="donation_history.php" class="btn btn-outline-secondary py-2 rounded-3">View History</a>
                </div>
                <div class="mt-4 p-3 rounded-3 bg-light border border-dashed">
                    <small class="text-muted d-block mb-1">Emergency Help?</small>
                    <p class="mb-0 fw-bold"><i class="fas fa-phone-alt text-danger me-1"></i> 1800-BLOOD-HELP</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  </div>
</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
