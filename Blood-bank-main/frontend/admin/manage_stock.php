<?php
/**
 * frontend/admin/manage_stock.php — Blood Inventory using mysqli
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

// Ensure user is admin
if (!isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'admin') {
    header("Location: ../pages/login.php?error=Access denied");
    exit;
}

// Fetch all blood inventory
$result = $conn->query("SELECT * FROM blood_inventory");
$inventory = $result->fetch_all(MYSQLI_ASSOC);

$totalUnits = 0;
$lowStock    = 0;
foreach ($inventory as $item) {
    $totalUnits += $item['units_available'];
    if ($item['units_available'] < 10) $lowStock++;
}
$fullStock = count($inventory) - $lowStock;

$error   = $_GET['error'] ?? '';
$success = $_GET['success'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Blood Inventory – LifeFlow Admin</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body>
<div class="app-wrapper">
  <aside class="sidebar">
    <div class="sidebar-brand"><div class="logo-text">LifeFlow</div><div class="logo-sub">Blood Bank System</div></div>
    <nav class="sidebar-nav">
      <a href="dashboard.php"       class="sidebar-link"><i class="fas fa-gauge"></i> Dashboard</a>
      <a href="manage_stock.php"    class="sidebar-link active"><i class="fas fa-tint"></i> Blood Inventory</a>
      <a href="../staff/add_donation.php" class="sidebar-link"><i class="fas fa-plus-circle"></i> Add Donation</a>
      <a href="../../backend/logout.php" class="sidebar-link text-danger border-top mt-auto">
        <i class="fas fa-right-from-bracket"></i> Logout
      </a>
    </nav>
  </aside>

  <div class="main-content">
    <div class="topbar"><div class="topbar-title">Blood Inventory</div></div>
    <div class="page-content">
      
      <?php if ($error): ?>
      <div class="alert alert-danger py-2"><?php echo htmlspecialchars($error); ?></div>
      <?php endif; ?>

      <?php if ($success): ?>
      <div class="alert alert-success py-2"><?php echo htmlspecialchars($success); ?></div>
      <?php endif; ?>

      <div class="row g-3 mb-4 text-center">
        <div class="col-sm-4">
          <div class="dash-card py-3">
            <h3 class="fw-bold mb-0"><?php echo $totalUnits; ?></h3>
            <small class="text-muted">Total Units</small>
          </div>
        </div>
        <div class="col-sm-4">
          <div class="dash-card py-3">
            <h3 class="fw-bold mb-0 text-danger"><?php echo $lowStock; ?></h3>
            <small class="text-muted">Low Stock groups</small>
          </div>
        </div>
        <div class="col-sm-4">
          <div class="dash-card py-3">
            <h3 class="fw-bold mb-0 text-success"><?php echo $fullStock; ?></h3>
            <small class="text-muted">Well Stocked</small>
          </div>
        </div>
      </div>

      <div class="table-card bg-white border rounded-4 p-3">
        <div class="table-responsive">
          <table class="table align-middle">
            <thead>
              <tr><th>Blood Group</th><th>Units</th><th>Last Updated</th><th>Action</th></tr>
            </thead>
            <tbody>
              <?php foreach($inventory as $item): 
                $units = $item['units_available'];
              ?>
              <tr>
                <td><span class="badge-blood"><?php echo htmlspecialchars($item['blood_group']); ?></span></td>
                <td class="fw-bold <?php echo $units < 10 ? 'text-danger' : ''; ?>"><?php echo $units; ?></td>
                <td class="small text-muted"><?php echo date('d M Y H:i', strtotime($item['last_updated'])); ?></td>
                <td>
                  <form action="../../backend/update_stock_process.php" method="POST" class="d-flex gap-2">
                    <input type="hidden" name="blood_group" value="<?php echo $item['blood_group']; ?>">
                    <input type="number" name="units" class="form-control form-control-sm" value="<?php echo $units; ?>" style="width: 70px" min="0">
                    <button type="submit" class="btn btn-sm btn-outline-danger">Update</button>
                  </form>
                </td>
              </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>
