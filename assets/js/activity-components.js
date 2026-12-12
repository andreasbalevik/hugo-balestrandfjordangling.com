/* Site-specific booking behaviour. Dialog open/close, focus return, scroll
   lock and the theme carousel are owned by the theme's assets/js/theme.js
   ([data-open-modal] / [data-close-modal]); what remains here is only what
   the theme does not cover:
   - clicks on the booking backdrop wrapper inside the dialog, and
   - the booking date input's minimum (today). */

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("dialog").forEach(function (dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target.classList?.contains("booking-backdrop")) {
        dialog.close();
      }
    });
  });

  const dateInput = document.getElementById("date");
  if (dateInput) {
    const today = new Date();
    const localToday = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    dateInput.min = localToday;
  }
});
