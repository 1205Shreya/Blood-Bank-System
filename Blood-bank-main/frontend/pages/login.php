<?php
/**
 * frontend/pages/login.php — Login page using mysqli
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
  <title>Sign In – LifeFlow</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body class="bg-light">
  <div class="container d-flex align-items-center justify-content-center" style="min-height: 100vh;">
    <div class="bg-white p-4 p-md-5 rounded-4 border shadow-sm" style="width: 100%; max-width: 450px;">
      <div class="text-center mb-4">
        <h2 class="fw-bold text-danger">LifeFlow</h2>
        <p class="text-muted">Sign in to your account</p>
      </div>

      <?php if ($error): ?>
      <div class="alert alert-danger py-2 text-center" style="font-size: 0.9rem;"><?php echo htmlspecialchars($error); ?></div>
      <?php endif; ?>

      <form action="../../backend/login_process.php" method="POST">
        <div class="mb-3">
          <label class="form-label">Email Address</label>
          <input type="email" name="email" class="form-control" placeholder="name@example.com" required/>
        </div>
        <div class="mb-4">
          <label class="form-label">Password</label>
          <input type="password" name="password" class="form-control" placeholder="••••••••" required/>
        </div>
        <button type="submit" class="btn btn-danger w-100 py-2 mb-3">Sign In</button>
      </form>

      <p class="text-center text-muted mb-0 small">
        Don't have an account? <a href="register.php" class="text-danger fw-bold">Sign Up</a>
      </p>
    </div>
  </div>
</body>
</html>
