const dropdowns = Array.from(document.querySelectorAll(".nav-menu .dropdown"));

function setDropdownOpen(dropdown, isOpen) {
  const toggle = dropdown.querySelector(".dropdown-toggle");
  dropdown.classList.toggle("is-open", isOpen);
  dropdown.classList.toggle("is-closed", !isOpen);
  toggle.setAttribute("aria-expanded", String(isOpen));
}

function closeDropdowns(except) {
  dropdowns.forEach((dropdown) => {
    if (dropdown !== except) {
      setDropdownOpen(dropdown, false);
    }
  });
}

dropdowns.forEach((dropdown) => {
  const toggle = dropdown.querySelector(".dropdown-toggle");

  toggle.addEventListener("click", () => {
    const shouldOpen = !dropdown.classList.contains("is-open");
    closeDropdowns(dropdown);
    setDropdownOpen(dropdown, shouldOpen);
  });
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest(".nav-menu .dropdown")) {
    closeDropdowns();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  const openDropdown = dropdowns.find((dropdown) => dropdown.classList.contains("is-open"));
  if (openDropdown) {
    setDropdownOpen(openDropdown, false);
    openDropdown.querySelector(".dropdown-toggle").focus();
  }
});
