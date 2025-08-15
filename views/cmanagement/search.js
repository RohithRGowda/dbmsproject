function filterTable() {
  
  const searchTerm = document.getElementById("searchInput").value.toLowerCase();

 
  const tableRows = document.querySelectorAll("table td tr:not(:first-child)");


  tableRows.forEach((row) => {
    row.style.display = ""; // Reset display to default
  });

  
  for (let i = 0; i < tableRows.length; i++) {
    const nameCell = tableRows[i].querySelector("td.Firstname"); // Adjust selector if needed
    const nameText = nameCell.textContent || nameCell.innerText; // Handle text/innerText differences

    if (nameText.toLowerCase().includes(searchTerm)) {
      tableRows[i].style.display = ""; // Show matching rows
    } else {
      tableRows[i].style.display = "none"; // Hide non-matching rows
    }
  }
}

// Attach event listeners for both input change and form submission
document.getElementById("searchInput").addEventListener("input", filterTable);
document.querySelector("form").addEventListener("submit", function(event) {
  event.preventDefault(); // Prevent form submission to avoid unnecessary page reload
  filterTable();
});