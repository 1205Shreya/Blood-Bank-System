<?php
/**
 * frontend/pages/index.php — Public home page using mysqli
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

// Fetch stats for the home page
// 1. Total Registered Donors
$stmt = $conn->query("SELECT COUNT(*) FROM users WHERE role = 'donor'");
$totalDonors = $stmt->fetch_row()[0] ?? 0;

// 2. Total Units Available
$stmt = $conn->query("SELECT SUM(units_available) FROM blood_inventory");
$totalUnits = $stmt->fetch_row()[0] ?? 0;

// 3. Lives Saved
$livesSaved = calculateLivesSaved($totalDonors); // Simple estimation based on donors or actual donations

// Quick Search Handlers
$foundUnits  = null;
$foundDonors = null;
$foundGroup  = $_GET['group'] ?? '';

if ($foundGroup) {
    $foundUnits = getBloodStock($conn, $foundGroup);
    
    $stmt = $conn->prepare("SELECT COUNT(*) FROM users WHERE blood_group = ? AND role = 'donor'");
    $stmt->bind_param("s", $foundGroup);
    $stmt->execute();
    $foundDonors = $stmt->get_result()->fetch_row()[0] ?? 0;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>LifeFlow – Blood Bank Management System</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body>

<nav class="navbar-lifeflow">
  <div class="container d-flex align-items-center justify-content-between">
    <a href="index.php" class="brand-logo">Life<span>Flow</span></a>
    <div class="d-flex align-items-center gap-2">
      <a href="find_blood.php" class="d-none d-md-inline text-muted me-3">Find Blood</a>
      <a href="login.php" class="btn-login-nav">Sign In</a>
    </div>
  </div>
</nav>

<section class="hero-section">
  <div class="container text-center">
    <h1>Every Drop <span class="highlight">Counts.</span><br>Save Lives Today.</h1>
    <p class="hero-subtitle mb-4">Connect with donors and save lives in your community.</p>
    <div class="d-flex gap-3 justify-content-center">
      <a href="register.php" class="btn-hero-primary">Become a Donor</a>
      <a href="find_blood.php" class="btn btn-outline-danger rounded-pill px-4">Find Blood</a>
    </div>
  </div>
</section>

<!-- Stats -->
<section class="py-5 bg-white border-top border-bottom">
  <div class="container">
    <div class="row g-4 text-center">
      <div class="col-md-4">
        <h2 class="fw-800 text-danger mb-0"><?php echo number_format($totalDonors); ?></h2>
        <p class="text-muted">Registered Donors</p>
      </div>
      <div class="col-md-4">
        <h2 class="fw-800 text-danger mb-0"><?php echo number_format($totalUnits); ?></h2>
        <p class="text-muted">Units in Stock</p>
      </div>
      <div class="col-md-4">
        <h2 class="fw-800 text-danger mb-0"><?php echo number_format($livesSaved); ?></h2>
        <p class="text-muted">Lives Saved</p>
      </div>
    </div>
  </div>
</section>

<!-- Blood Finder -->
<section class="py-5 bg-light">
  <div class="container">
    <div class="blood-finder-card mx-auto shadow-sm" style="max-width: 600px; background: #fff; padding: 2rem; border-radius: 1rem;">
      <h4 class="text-center mb-4 fw-bold">Emergency Blood Finder</h4>
      <form action="index.php" method="GET" class="mb-4">
        <div class="row g-2">
          <?php 
          $groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
          foreach($groups as $g): ?>
          <div class="col-3">
            <button type="submit" name="group" value="<?php echo $g; ?>" 
                    class="btn w-100 py-2 <?php echo $foundGroup == $g ? 'btn-danger' : 'btn-outline-danger'; ?>">
              <?php echo $g; ?>
            </button>
          </div>
          <?php endforeach; ?>
        </div>
      </form>

      <?php if ($foundGroup): ?>
      <div class="alert <?php echo $foundUnits > 0 ? 'alert-success' : 'alert-warning'; ?> border-0 rounded-3">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <strong>Group <?php echo htmlspecialchars($foundGroup); ?></strong>: 
            <?php echo $foundUnits; ?> Units Available
            <br/><small><?php echo $foundDonors; ?> Eligible Donors found</small>
          </div>
          <a href="find_blood.php?group=<?php echo urlencode($foundGroup); ?>" class="btn btn-sm btn-light">View Donors</a>
        </div>
      </div>
      <?php endif; ?>
    </div>
  </div>
</section>

<footer class="py-4 bg-dark text-white text-center">
  <p class="mb-0 small">© 2026 LifeFlow Blood Bank System. All rights reserved.</p>
</footer>
</body>
</html>
