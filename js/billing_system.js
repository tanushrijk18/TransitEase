/* TransitEase — Book Transport & Billing System Logic */
(() => {
  'use strict';

  const GST_RATE = 0.05;

  const studentNameInput = document.getElementById('billingStudentName');
  const rollNoInput = document.getElementById('billingRollNo');
  const startDateInput = document.getElementById('billingStartDate');

  const routeRows = Array.from(document.querySelectorAll('#billingRoutesTable tbody tr'));
  const summaryRoutesCountEl = document.getElementById('summaryRoutesCount');
  const summarySubtotalEl = document.getElementById('summarySubtotal');
  const summaryGstEl = document.getElementById('summaryGst');
  const summaryTotalEl = document.getElementById('summaryTotal');

  const calcFareBtn = document.getElementById('calcFareBtn');
  const confirmBookingBtn = document.getElementById('confirmBookingBtn');
  const resetBillingBtn = document.getElementById('resetBillingBtn');
  const bookingMsgEl = document.getElementById('bookingMsg');

  function formatINR(amount) {
    return `\u20B9${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  function escapeText(value) {
    if (window.TransitEase && typeof window.TransitEase.escapeHtml === 'function') {
      return window.TransitEase.escapeHtml(value);
    }
    const div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML;
  }

  function calculateBilling() {
    let subtotal = 0;
    let selectedCount = 0;
    const selectedItems = [];

    routeRows.forEach((row) => {
      const farePerMonth = Number(row.dataset.fare) || 0;
      const routeId = row.dataset.routeId || '';
      const routeTitleEl = row.querySelector('td:nth-child(3) .fw-semibold');
      const routeName = routeTitleEl ? routeTitleEl.textContent.trim() : routeId;
      const monthsInput = row.querySelector('.months-input');
      const rowTotalEl = row.querySelector('.row-total');

      let months = parseInt(monthsInput.value, 10);
      if (Number.isNaN(months) || months < 0) {
        months = 0;
      } else if (months > 12) {
        months = 12;
        monthsInput.value = '12';
      }

      const rowTotal = farePerMonth * months;
      rowTotalEl.textContent = formatINR(rowTotal);

      if (months > 0) {
        row.classList.add('selected');
        selectedCount += 1;
        subtotal += rowTotal;
        selectedItems.push({ routeId, routeName, months, farePerMonth, rowTotal });
      } else {
        row.classList.remove('selected');
      }
    });

    const gstAmount = subtotal * GST_RATE;
    const grandTotal = subtotal + gstAmount;

    summaryRoutesCountEl.textContent = String(selectedCount);
    summarySubtotalEl.textContent = formatINR(subtotal);
    summaryGstEl.textContent = formatINR(gstAmount);
    summaryTotalEl.textContent = formatINR(grandTotal);

    return {
      selectedCount,
      selectedItems,
      subtotal,
      gstAmount,
      grandTotal
    };
  }

  function showBookingAlert(type, htmlContent) {
    bookingMsgEl.innerHTML = `
      <div class="alert alert-${type} small mb-0" role="alert">
        ${htmlContent}
      </div>
    `;
  }

  function handleConfirmBooking() {
    const summary = calculateBilling();
    const name = studentNameInput.value.trim();
    const rollNo = rollNoInput.value.trim().toUpperCase();
    const startDate = startDateInput.value;

    const errors = [];
    if (name.length < 3) {
      errors.push('Enter a valid student name (at least 3 characters).');
    }
    if (!rollNo) {
      errors.push('Enter your college roll number.');
    }
    if (!startDate) {
      errors.push('Select a transport pass start date.');
    }
    if (summary.selectedCount === 0) {
      errors.push('Select at least one bus route with 1–12 months.');
    }

    if (errors.length > 0) {
      const listItems = errors.map((err) => `<li>${escapeText(err)}</li>`).join('');
      showBookingAlert(
        'danger',
        `<strong>Unable to confirm booking:</strong><ul class="mb-0 mt-1 ps-3">${listItems}</ul>`
      );
      return;
    }

    const routesSummary = summary.selectedItems
      .map((item) => `<li>${escapeText(item.routeId)} (${escapeText(item.routeName)}) &times; ${item.months} mo — ${formatINR(item.rowTotal)}</li>`)
      .join('');

    showBookingAlert(
      'success',
      `
        <div class="fw-bold mb-1"><i class="bi bi-check-circle-fill me-1"></i> Booking Confirmed!</div>
        <div><strong>Student:</strong> ${escapeText(name)} (${escapeText(rollNo)})</div>
        <div><strong>Start Date:</strong> ${escapeText(startDate)}</div>
        <ul class="mb-1 mt-1 ps-3">${routesSummary}</ul>
        <div class="border-top pt-1 mt-1">
          <strong>Total Paid (incl. 5% GST):</strong> ${formatINR(summary.grandTotal)}
        </div>
      `
    );
  }

  function handleReset() {
    studentNameInput.value = '';
    rollNoInput.value = '';
    startDateInput.value = '';

    routeRows.forEach((row) => {
      const monthsInput = row.querySelector('.months-input');
      const rowTotalEl = row.querySelector('.row-total');
      monthsInput.value = '0';
      rowTotalEl.textContent = formatINR(0);
      row.classList.remove('selected');
    });

    summaryRoutesCountEl.textContent = '0';
    summarySubtotalEl.textContent = formatINR(0);
    summaryGstEl.textContent = formatINR(0);
    summaryTotalEl.textContent = formatINR(0);
    bookingMsgEl.innerHTML = '';
  }

  routeRows.forEach((row) => {
    const input = row.querySelector('.months-input');
    input.addEventListener('input', calculateBilling);
    input.addEventListener('change', calculateBilling);
  });

  calcFareBtn.addEventListener('click', () => {
    const summary = calculateBilling();
    if (summary.selectedCount === 0) {
      showBookingAlert('warning', 'Enter at least 1 month for a route to calculate the fare.');
    } else {
      bookingMsgEl.innerHTML = '';
    }
  });

  confirmBookingBtn.addEventListener('click', handleConfirmBooking);
  resetBillingBtn.addEventListener('click', handleReset);

  calculateBilling();
})();
