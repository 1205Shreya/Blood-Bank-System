<?php
require_once '../../backend/config.php';
require_once '../../backend/functions.php';

// In a real system, we'd check if $_SESSION['user_role'] is 'staff' or 'admin'
$error   = $_GET['error'] ?? '';
$success = $_GET['success'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Add Donation – LifeFlow Staff</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"/>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="../public/css/style.css"/>
</head>
<body>
<div class="app-wrapper">
  <aside class="sidebar">
    <div class="sidebar-brand"><div class="logo-text">LifeFlow</div><div class="logo-sub">Staff Panel</div></div>
    <nav class="sidebar-nav">
      <a href="staff_dashboard.php"  class="sidebar-link"><i class="fas fa-gauge"></i> Dashboard</a>
      <a href="add_donation.php"    class="sidebar-link active"><i class="fas fa-plus-circle"></i> Add Donation</a>
      <a href="../../backend/logout.php" class="sidebar-link text-danger"><i class="fas fa-right-from-bracket"></i> Logout</a>
    </nav>
  </aside>

  <div class="main-content">
    <div class="topbar"><div class="topbar-title"><i class="fas fa-plus-circle me-2 text-danger"></i>Record New Donation</div></div>
    <div class="page-content">
      
      <?php if ($error): ?>
      <div class="alert alert-danger py-2"><?php echo htmlspecialchars($error); ?></div>
      <?php endif; ?>

      <?php if ($success): ?>
      <div class="alert alert-success py-2"><?php echo htmlspecialchars($success); ?></div>
      <?php endif; ?>

      <div class="row g-4">
        <!-- Step 1: Find Donor -->
        <div class="col-md-5">
          <div class="bg-white border rounded-3 p-4">
            <h6 class="mb-3 fw-bold"><span class="badge bg-danger me-2">1</span>Find Donor</h6>
            <div class="input-group mb-3">
              <input id="donorSearch" type="text" class="form-control" placeholder="Search by name or phone…"/>
              <button class="btn btn-outline-danger" onclick="searchDonors()"><i class="fas fa-search"></i></button>
            </div>
            <div id="searchResults"></div>
            <!-- Selected donor card -->
            <div id="selectedDonor" class="d-none p-3 border rounded-3 bg-light">
              <div class="fw-bold" id="sdName">—</div>
              <div id="sdBg" class="mt-1"></div>
              <div id="sdInfo" class="text-muted small mt-1">—</div>
              <div id="sdEligibility" class="mt-2"></div>
            </div>
          </div>
        </div>

        <!-- Step 2: Donation Form -->
        <div class="col-md-7">
          <div class="bg-white border rounded-3 p-4">
            <h6 class="mb-3 fw-bold"><span class="badge bg-danger me-2">2</span>Donation Details</h6>
            <form id="donationForm" action="../../backend/add_donation_process.php" method="POST">
              <input type="hidden" name="donor_id" id="dDonorId"/>
              <div class="row g-3">
                <div class="col-sm-6">
                  <label class="form-label">Donation Date *</label>
                  <input name="donation_date" id="dDate" type="date" class="form-control" value="<?php echo date('Y-m-d'); ?>" required/>
                </div>
                <div class="col-sm-6">
                  <label class="form-label">Units *</label>
                  <select name="units" id="dUnits" class="form-select" required><option value="1">1 Unit</option><option value="2">2 Units</option></select>
                </div>
                <div class="col-12">
                  <label class="form-label">Notes</label>
                  <input name="notes" id="dNotes" type="text" class="form-control" placeholder="Optional notes…"/>
                </div>
              </div>
              <div class="mt-4">
                <button type="submit" class="btn-primary-red"><i class="fas fa-save me-1"></i> Save Donation</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<script>
  async function searchDonors() {
    const q = document.getElementById('donorSearch').value.trim();
    if (!q) return;
    const res = document.getElementById('searchResults');
    res.innerHTML = '<div class="text-center py-2"><div class="spinner-border spinner-border-sm text-danger"></div></div>';
    try {
      const response = await fetch(`../../backend/search_donors.php?q=${encodeURIComponent(q)}`);
      const donors = await response.json();
      
      if (!donors.length) { res.innerHTML = '<div class="text-muted small py-2">No donors found.</div>'; return; }
      res.innerHTML = donors.map(d => `
        <div class="d-flex align-items-center justify-content-between p-2 border rounded-3 mb-1 cursor-pointer" onclick='selectDonor(${JSON.stringify(d).replace(/'/g, "&apos;")})'>
          <div>
            <div class="fw-600" style="font-size:.9rem">${d.name}</div>
            <div class="text-muted" style="font-size:.78rem">${d.phone || ''}</div>
          </div>
          <span class="badge-blood">${d.blood_group}</span>
        </div>`).join('');
    } catch (err) { alert('Search failed'); }
  }

  function selectDonor(d) {
    document.getElementById('dDonorId').value = d.id;
    document.getElementById('searchResults').innerHTML = '';
    document.getElementById('sdName').textContent = d.name;
    document.getElementById('sdBg').innerHTML = `<span class="badge-blood">${d.blood_group}</span>`;
    document.getElementById('sdInfo').textContent = `${d.gender || ''} · Age ${d.age || '—'} · ${d.phone || '—'}`;
    
    const elig = d.is_eligible;
    document.getElementById('sdEligibility').innerHTML = elig
      ? `<span class="badge bg-success"><i class="fas fa-circle-check me-1"></i>Eligible to Donate</span>`
      : `<span class="badge bg-warning text-dark"><i class="fas fa-clock me-1"></i>${d.elig_message}</span>`;
    document.getElementById('selectedDonor').classList.remove('d-none');
  }
</script>
</body>
</html>
