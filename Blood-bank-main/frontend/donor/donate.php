<?php
/**
 * frontend/donor/donate.php — Page for donor to record a donation
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: ../pages/login.php");
    exit;
}

$user_id = $_SESSION['user_id'];
$user    = getUserDetails($conn, $user_id);

// Check eligibility before allowing donation
$lastDonation = getLastDonationDate($conn, $user_id);
$eligibility  = checkEligibility($lastDonation);

$error   = $_GET['error'] ?? '';
$success = $_GET['success'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Donate Blood – LifeFlow</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body>
<div class="app-wrapper">
  <aside class="sidebar">
    <div class="sidebar-brand"><div class="logo-text">LifeFlow</div><div class="logo-sub">Donor Portal</div></div>
    <nav class="sidebar-nav">
      <a href="dashboard.php"  class="sidebar-link"><i class="fas fa-gauge"></i> My Dashboard</a>
      <a href="donation_history.php" class="sidebar-link"><i class="fas fa-history"></i> Donation History</a>
      <a href="profile.php"   class="sidebar-link"><i class="fas fa-user-pen"></i> Update Profile</a>
      <a href="donate.php"    class="sidebar-link active"><i class="fas fa-plus-circle"></i> Donate Now</a>
      <a href="../../backend/logout.php"  class="sidebar-link text-danger"><i class="fas fa-right-from-bracket"></i> Logout</a>
    </nav>
  </aside>

  <div class="main-content">
    <div class="topbar"><div class="topbar-title">Donate Blood</div></div>
    <div class="page-content">
      <div class="form-card mx-auto" style="max-width: 500px;">
        
        <?php if ($error): ?>
        <div class="alert alert-danger py-2"><?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>

        <?php if ($success): ?>
        <div class="alert alert-success py-2"><?php echo htmlspecialchars($success); ?></div>
        <?php endif; ?>

        <?php if (!$eligibility['eligible']): ?>
        <div class="alert alert-warning">
            <h6 class="fw-bold"><i class="fas fa-clock me-2"></i>Not Eligible Yet</h6>
            <p class="mb-0"><?php echo $eligibility['message']; ?></p>
        </div>
        <a href="dashboard.php" class="btn btn-outline-secondary w-100">Back to Dashboard</a>
        <?php else: ?>
        <form action="../../backend/add_donation_process.php" method="POST">
          <input type="hidden" name="donor_id" value="<?php echo $user_id; ?>"/>
          <p class="text-muted small mb-4">You are eligible to donate. Please record your donation details below.</p>
          <div class="mb-3">
            <label class="form-label">Donation Date</label>
            <input type="date" name="donation_date" class="form-control" value="<?php echo date('Y-m-d'); ?>" required/>
          </div>
          <div class="mb-3">
            <label class="form-label">Units (Standard 1 unit = 450ml)</label>
            <select name="units" class="form-select">
                <option value="1">1 Unit</option>
                <option value="2">2 Units</option>
            </select>
          </div>
          <div class="mt-4">
            <button type="submit" class="btn-primary-red w-100"><i class="fas fa-heart me-1"></i> Confirm Donation</button>
          </div>
        </form>
        <?php endif; ?>
      </div>
    </div>
  </div>
</div>
</body>
</html>
