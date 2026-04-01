<?php
/**
 * frontend/pages/register.php — Registration page using mysqli
 */
require_once '../../backend/config.php';

// Redirect if already logged in
if (isset($_SESSION['user_id'])) {
    header("Location: ../donor/dashboard.php");
    exit;
}

$error = $_GET['error'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Become a Donor – LifeFlow</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body class="bg-light">
  <div class="container d-flex align-items-center justify-content-center py-5">
    <div class="bg-white p-4 p-md-5 rounded-4 border shadow-sm" style="width: 100%; max-width: 650px;">
      <div class="text-center mb-4">
        <h2 class="fw-bold text-danger">Join LifeFlow</h2>
        <p class="text-muted">Register as a life-saving blood donor today</p>
      </div>

      <?php if ($error): ?>
      <div class="alert alert-danger py-2 text-center" style="font-size: 0.9rem;"><?php echo htmlspecialchars($error); ?></div>
      <?php endif; ?>

      <form action="../../backend/register_process.php" method="POST">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-control" placeholder="John Doe" required/>
          </div>
          <div class="col-md-6">
            <label class="form-label">Email Address</label>
            <input type="email" name="email" class="form-control" placeholder="john@example.com" required/>
          </div>
          <div class="col-md-6">
            <label class="form-label">Password</label>
            <input type="password" name="password" class="form-control" placeholder="••••••••" required/>
          </div>
          <div class="col-md-6">
            <label class="form-label">Phone Number</label>
            <input type="text" name="phone" class="form-control" placeholder="1234567890"/>
          </div>
          <div class="col-md-6">
            <label class="form-label">Blood Group</label>
            <select name="blood_group" class="form-select" required>
              <option value="">Select...</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Age</label>
            <input type="number" name="age" class="form-control" min="18" max="65" value="25"/>
          </div>
          <div class="col-md-3">
            <label class="form-label">Gender</label>
            <select name="gender" class="form-select">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
            </select>
          </div>
          <div class="col-12">
            <label class="form-label">Address</label>
            <textarea name="address" class="form-control" rows="2" placeholder="Your street address..."></textarea>
          </div>
        </div>

        <button type="submit" class="btn btn-danger w-100 py-3 mt-4 mb-3 fw-bold">Register as Donor</button>
      </form>

      <p class="text-center text-muted mb-0 small">
        Already have an account? <a href="login.php" class="text-danger fw-bold">Sign In</a>
      </p>
    </div>
  </div>
</body>
</html>
