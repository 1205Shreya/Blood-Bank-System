<?php
/**
 * frontend/donor/profile.php — Profile update page
 */
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: ../pages/login.php");
    exit;
}

$user_id = $_SESSION['user_id'];
$user    = getUserDetails($conn, $user_id);

$error   = $_GET['error'] ?? '';
$success = $_GET['success'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Update Profile – LifeFlow</title>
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
      <a href="profile.php"   class="sidebar-link active"><i class="fas fa-user-pen"></i> Update Profile</a>
      <a href="../pages/find_blood.php" class="sidebar-link"><i class="fas fa-tint"></i> Find Blood</a>
      <a href="../../backend/logout.php"  class="sidebar-link text-danger"><i class="fas fa-right-from-bracket"></i> Logout</a>
    </nav>
    <div class="sidebar-footer"><div class="sidebar-user-name"><?php echo htmlspecialchars($user['name']); ?></div><div class="sidebar-user-role">Donor</div></div>
  </aside>

  <div class="main-content">
    <div class="topbar"><div class="topbar-title"><i class="fas fa-user-pen me-2 text-danger"></i>Update My Profile</div></div>
    <div class="page-content">
      <div class="form-card mx-auto" style="max-width: 600px;">
        
        <?php if ($error): ?>
        <div class="alert alert-danger py-2"><?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>

        <?php if ($success): ?>
        <div class="alert alert-success py-2"><?php echo htmlspecialchars($success); ?></div>
        <?php endif; ?>

        <form action="../../backend/update_profile_process.php" method="POST">
          <div class="row g-3">
            <div class="col-12">
              <label class="form-label">Full Name</label>
              <input type="text" name="name" class="form-control" value="<?php echo htmlspecialchars($user['name']); ?>" required/>
            </div>
            <div class="col-sm-6">
              <label class="form-label">Phone Number</label>
              <input type="text" name="phone" class="form-control" value="<?php echo htmlspecialchars($user['phone']); ?>"/>
            </div>
            <div class="col-sm-6">
              <label class="form-label">Blood Group</label>
              <select name="blood_group" class="form-select">
                <?php 
                $groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
                foreach($groups as $g):
                  $sel = ($user['blood_group'] == $g) ? 'selected' : '';
                  echo "<option value='$g' $sel>$g</option>";
                endforeach;
                ?>
              </select>
            </div>
            <div class="col-sm-6">
              <label class="form-label">Age</label>
              <input type="number" name="age" class="form-control" value="<?php echo htmlspecialchars($user['age']); ?>"/>
            </div>
            <div class="col-sm-6">
              <label class="form-label">Gender</label>
              <select name="gender" class="form-select">
                <option value="Male" <?php echo ($user['gender'] == 'Male' ? 'selected' : ''); ?>>Male</option>
                <option value="Female" <?php echo ($user['gender'] == 'Female' ? 'selected' : ''); ?>>Female</option>
                <option value="Other" <?php echo ($user['gender'] == 'Other' ? 'selected' : ''); ?>>Other</option>
              </select>
            </div>
            <div class="col-12">
              <label class="form-label">Address</label>
              <textarea name="address" class="form-control" rows="3"><?php echo htmlspecialchars($user['address']); ?></textarea>
            </div>
          </div>
          <div class="mt-4">
            <button type="submit" class="btn-primary-red w-100">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</div>
</body>
</html>
