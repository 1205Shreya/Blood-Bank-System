<?php
/**
 * frontend/pages/find_blood.php — Public blood search page using mysqli
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

$searchGroup = $_GET['group'] ?? '';
$results      = [];

if ($searchGroup) {
    // Current stock
    $stock = getBloodStock($conn, $searchGroup);
    
    // Eligible donors for this group
    $query = "SELECT name, phone, age, gender, address FROM users 
              WHERE blood_group = ? AND role = 'donor'";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("s", $searchGroup);
    $stmt->execute();
    $results = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

// Fetch all stock for overview
$allStock = [];
$groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
foreach ($groups as $g) {
    $allStock[$g] = getBloodStock($conn, $g);
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Find Blood – LifeFlow</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body>
<nav class="navbar-lifeflow">
  <div class="container d-flex align-items-center justify-content-between">
    <a href="index.php" class="brand-logo">Life<span>Flow</span></a>
    <div class="d-flex align-items-center gap-2">
      <a href="login.php" class="btn-login-nav">Sign In</a>
    </div>
  </div>
</nav>

<section class="py-5 bg-light">
  <div class="container">
    <div class="text-center mb-5">
        <h2 class="fw-800">Find Blood Donors</h2>
        <p class="text-muted">Search for available blood stock and eligible donors in our network</p>
    </div>

    <div class="row g-4">
        <!-- Stock Overview -->
        <div class="col-lg-4">
            <div class="bg-white border rounded-4 p-4">
                <h6 class="fw-bold mb-4">Current Availability</h6>
                <div class="row g-2">
                    <?php foreach($allStock as $g => $s): 
                        $pct = min(100, ($s / 50) * 100);
                        $clr = $s == 0 ? 'bg-danger' : ($s < 10 ? 'bg-warning' : 'bg-success');
                    ?>
                    <div class="col-6 mb-3">
                        <div class="p-2 border rounded-3 bg-light text-center">
                            <div class="fw-700"><?php echo $g; ?></div>
                            <div class="text-muted small"><?php echo $s; ?> Units</div>
                            <div class="progress mt-2" style="height: 4px;">
                                <div class="progress-bar <?php echo $clr; ?>" style="width: <?php echo $pct; ?>%"></div>
                            </div>
                        </div>
                    </div>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>

        <!-- Search Results -->
        <div class="col-lg-8">
            <div class="bg-white border rounded-4 p-4 mb-4">
                <form action="find_blood.php" method="GET" class="row g-3">
                    <div class="col-md-9">
                        <select name="group" class="form-select form-select-lg">
                            <option value="">Select Blood Group...</option>
                            <?php foreach($groups as $g): ?>
                            <option value="<?php echo $g; ?>" <?php echo $searchGroup == $g ? 'selected' : ''; ?>><?php echo $g; ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <button type="submit" class="btn btn-danger btn-lg w-100">Search</button>
                    </div>
                </form>
            </div>

            <?php if ($searchGroup): ?>
            <div class="results-header d-flex justify-content-between align-items-center mb-3">
                <h6 class="mb-0 fw-bold">Donors for Group <span class="text-danger"><?php echo $searchGroup; ?></span></h6>
                <span class="badge bg-light text-dark border"><?php echo count($results); ?> found</span>
            </div>
            
            <?php if (empty($results)): ?>
                <div class="text-center py-5 bg-white border rounded-4">
                    <i class="fas fa-search fa-3x text-muted mb-3"></i>
                    <p class="text-muted">No donors found for this blood group.</p>
                </div>
            <?php else: foreach($results as $r): ?>
                <div class="donor-result-card bg-white border rounded-4 p-3 mb-2 d-flex align-items-center justify-content-between">
                    <div>
                        <div class="fw-bold"><?php echo htmlspecialchars($r['name']); ?></div>
                        <div class="text-muted small"><?php echo htmlspecialchars($r['gender']); ?> · Age <?php echo $r['age']; ?></div>
                    </div>
                    <div class="text-end">
                        <a href="tel:<?php echo htmlspecialchars($r['phone']); ?>" class="btn btn-sm btn-outline-danger"><i class="fas fa-phone-alt me-1"></i> Call</a>
                    </div>
                </div>
            <?php endforeach; endif; ?>
            <?php endif; ?>
        </div>
    </div>
  </div>
</section>
</body>
</html>
