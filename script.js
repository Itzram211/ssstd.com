// Responsive menu toggle for small screens only
function toggleMenu() {
  const navList = document.getElementById('nav-list');
  navList.classList.toggle('open');
}

// Dropdown toggle for both desktop and mobile
document.addEventListener('DOMContentLoaded', function () {
  const dropdown = document.querySelector('.dropdown');
  const dropdownToggle = dropdown?.querySelector('.dropdown-toggle');
  if (dropdown && dropdownToggle) {
    dropdownToggle.addEventListener('click', function (e) {
      e.preventDefault();
      dropdown.classList.toggle('open');
    });

    document.addEventListener('click', function (e) {
      if (!dropdown.contains(e.target) && !dropdownToggle.contains(e.target)) {
        dropdown.classList.remove('open');
      }
    });
  }

  // Hide nav-list on resize if screen is large
  window.addEventListener('resize', function () {
    const navList = document.getElementById('nav-list');
    if (window.innerWidth > 800) {
      navList.classList.remove('open');
      navList.style.display = 'flex';
    } else {
      navList.style.display = '';
    }
  });
});

// Programs Section Script
document.addEventListener('DOMContentLoaded', function () {
  const viewMoreBtn = document.getElementById('view-more-btn');
  const programsGrid = document.querySelector('.programs-grid');
  let isExpanded = false;

  if (viewMoreBtn && programsGrid) {
    viewMoreBtn.addEventListener('click', () => {
      programsGrid.classList.toggle('show-more');
      isExpanded = !isExpanded;
      viewMoreBtn.textContent = isExpanded ? 'View Less' : 'View More';
    });
  }

  if (programsGrid) {
    fetch('program.json')
      .then(response => response.json())
      .then(programs => {
        programsGrid.innerHTML = programs.map(p => `
          <div class="program-card">
            <h3>${p.title}</h3>
            <p>${p.description}</p>
          </div>
        `).join('');
      })
      .catch(error => console.error('Error loading programs:', error));
  }
});

// Event Section Script
document.addEventListener('DOMContentLoaded', () => {
  const viewAllBtn = document.querySelector('.view-all-btn');
  const hiddenCards = document.querySelectorAll('.event-card.hidden');

  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', (e) => {
      e.preventDefault();
      hiddenCards.forEach(card => {
        card.classList.remove('hidden');
      });
      viewAllBtn.style.display = 'none';
    });
  }

  // Countdown Functionality
  function updateCountdowns() {
    const countdowns = document.querySelectorAll('.event-card');
    countdowns.forEach(card => {
      const dateStr = card.getAttribute('data-date');
      const countdownEl = card.querySelector('.countdown');
      if (!dateStr || !countdownEl) return;

      const eventDate = new Date(dateStr);
      const now = new Date();
      const diff = eventDate - now;

      if (diff <= 0) {
        countdownEl.textContent = 'Event Started';
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);

      countdownEl.textContent = `${days}d ${hours}h ${minutes}m remaining`;
    });
  }

  updateCountdowns();
  setInterval(updateCountdowns, 60000);

  // Filter Events
  const filterButtons = document.querySelectorAll('.filter-btn');
  const eventCards = document.querySelectorAll('.event-card');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      const type = button.getAttribute('data-type');
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      eventCards.forEach(card => {
        const cardType = card.getAttribute('data-type');
        card.style.display = (type === 'all' || cardType === type) ? 'block' : 'none';
      });
    });
  });

  // Modal Functionality
  const modal = document.createElement('div');
  modal.className = 'event-modal';
  modal.innerHTML = `
    <div class="modal-content">
      <span class="modal-close">&times;</span>
      <h3 class="modal-title"></h3>
      <p class="modal-date"></p>
      <p class="modal-location"></p>
      <p class="modal-description"></p>
    </div>
  `;
  document.body.appendChild(modal);

  const modalTitle = modal.querySelector('.modal-title');
  const modalDate = modal.querySelector('.modal-date');
  const modalLocation = modal.querySelector('.modal-location');
  const modalDescription = modal.querySelector('.modal-description');
  const modalClose = modal.querySelector('.modal-close');

  modalClose.addEventListener('click', () => {
    modal.style.display = 'none';
  });

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });

  eventCards.forEach(card => {
    card.addEventListener('click', () => {
      modalTitle.textContent = card.querySelector('h3')?.textContent || '';
      modalDate.textContent = card.querySelector('.event-date')?.textContent || '';
      modalLocation.textContent = card.querySelector('.event-location')?.textContent || '';
      modalDescription.textContent = card.querySelector('p')?.textContent || '';
      modal.style.display = 'flex';
    });
  });

  // Add to Calendar
  eventCards.forEach(card => {
    const title = card.querySelector('h3')?.textContent || '';
    const location = card.querySelector('.event-location')?.textContent.replace('📍', '').trim() || '';
    const description = card.querySelector('p')?.textContent || '';
    const dateStr = card.getAttribute('data-date');
    const addBtn = card.querySelector('.add-calendar');

    if (addBtn && dateStr) {
      const start = new Date(dateStr);
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

      const formatDate = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');

      const href = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${formatDate(start)}/${formatDate(end)}&details=${encodeURIComponent(description)}&location=${encodeURIComponent(location)}&sf=true&output=xml`;

      addBtn.setAttribute('href', href);
      addBtn.setAttribute('target', '_blank');
    }
  });
});

// Alumni Directory Script
document.addEventListener('DOMContentLoaded', function () {
  const alumniDirectory = document.getElementById("alumni-directory");
  const searchInput = document.getElementById("search-input");
  const yearFilter = document.getElementById("year-filter");

  if (alumniDirectory && searchInput && yearFilter) {
    let allAlumniData = [];

    fetch('alumni.json')
      .then(response => response.json())
      .then(data => {
        allAlumniData = data;
        populateYearFilter(allAlumniData);
        displayAlumni(allAlumniData);
      })
      .catch(error => {
        console.error('Error fetching alumni data:', error);
        alumniDirectory.innerHTML = `<p>Failed to load alumni data. Please try again later.</p>`;
      });

    function populateYearFilter(data) {
      const years = [...new Set(data.map(alumni => alumni.year))].sort((a, b) => b - a);
      years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
      });
    }

    function displayAlumni(data) {
      alumniDirectory.innerHTML = '';
      if (data.length === 0) {
        alumniDirectory.innerHTML = `<p>No alumni found matching your criteria.</p>`;
        return;
      }
      data.forEach(alumnus => {
        const card = document.createElement('div');
        card.className = 'alumni-card';
        card.innerHTML = `
          <img src="${alumnus.image}" alt="${alumnus.name}" class="alumni-image" />
          <div class="alumni-info">
            <h3>${alumnus.name}</h3>
            <p><strong>Degree:</strong> ${alumnus.degree}</p>
            <p><strong>Year:</strong> ${alumnus.year}</p>
            <p>${alumnus.bio}</p>
          </div>
        `;
        alumniDirectory.appendChild(card);
      });
    }

    function filterAndSearch() {
      const searchTerm = searchInput.value.toLowerCase();
      const selectedYear = yearFilter.value;
      const filtered = allAlumniData.filter(alumnus => {
        const matchesYear = selectedYear === 'all' || alumnus.year === selectedYear;
        const matchesText =
          alumnus.name.toLowerCase().includes(searchTerm) ||
          alumnus.degree.toLowerCase().includes(searchTerm);
        return matchesYear && matchesText;
      });
      displayAlumni(filtered);
    }

    searchInput.addEventListener('input', filterAndSearch);
    yearFilter.addEventListener('change', filterAndSearch);
  }
});

// Graduates Grid Script
document.addEventListener('DOMContentLoaded', function () {
  const grid = document.getElementById('graduate-grid');
  const searchInput = document.getElementById('grad-search-input');
  const yearFilter = document.getElementById('grad-year-filter');
  let graduates = [];

  if (grid && searchInput && yearFilter) {
    fetch('graduates.json')
      .then(response => response.json())
      .then(data => {
        graduates = data;
        populateYearFilter(graduates);
        renderGraduates();
      })
      .catch(error => {
        console.error('Error loading graduates:', error);
        grid.innerHTML = "<p>⚠️ Failed to load graduates.</p>";
      });

    function populateYearFilter(data) {
      const years = [...new Set(data.map(g => g.year))].sort((a, b) => b - a);
      years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
      });
    }

    function renderGraduates(filterText = "", filterYear = "all") {
      grid.innerHTML = "";
      const filtered = graduates.filter(g => {
        const matchText =
          g.name.toLowerCase().includes(filterText.toLowerCase()) ||
          g.program.toLowerCase().includes(filterText.toLowerCase());
        const matchYear = filterYear === "all" || g.year === filterYear;
        return matchText && matchYear;
      });

      if (filtered.length === 0) {
        grid.innerHTML = "<p>No graduates found.</p>";
        return;
      }

      filtered.forEach(g => {
        const card = document.createElement("div");
        card.className = "graduate-card";
        card.innerHTML = `
          <img src="${g.image}" alt="${g.name}" class="graduate-image" />
          <div class="graduate-info">
            <h3>${g.name}</h3>
            <p><strong>Program:</strong> ${g.program}</p>
            <p><strong>Year:</strong> ${g.year}</p>
            <p>${g.bio}</p>
          </div>
        `;
        grid.appendChild(card);
      });
    }

    searchInput.addEventListener('input', () => {
      renderGraduates(searchInput.value, yearFilter.value);
    });
    yearFilter.addEventListener('change', () => {
      renderGraduates(searchInput.value, yearFilter.value);
    });
  }
});

// Undergraduate Grid Script
document.addEventListener('DOMContentLoaded', function () {
  const grid = document.getElementById('undergraduate-grid');
  const searchInput = document.getElementById('search-input');
  const yearFilter = document.getElementById('year-filter');
  let undergraduates = [];

  if (grid && searchInput && yearFilter) {
    fetch('undergraduates.json')
      .then(response => response.json())
      .then(data => {
        undergraduates = data;
        populateYearFilter(undergraduates);
        renderUndergraduates();
      })
      .catch(error => {
        console.error('Error loading undergraduates:', error);
        grid.innerHTML = "<p>⚠️ Failed to load students.</p>";
      });

    function populateYearFilter(data) {
      const years = [...new Set(data.map(u => u.year))].sort((a, b) => b - a);
      years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
      });
    }

    function renderUndergraduates(filterText = "", filterYear = "all") {
      grid.innerHTML = "";
      const filtered = undergraduates.filter(u => {
        const matchText =
          u.name.toLowerCase().includes(filterText.toLowerCase()) ||
          u.program.toLowerCase().includes(filterText.toLowerCase());
        const matchYear = filterYear === "all" || u.year === filterYear;
        return matchText && matchYear;
      });

      if (filtered.length === 0) {
        grid.innerHTML = "<p>No students found.</p>";
        return;
      }

      filtered.forEach(u => {
        const card = document.createElement("div");
        card.className = "undergrad-card";
        card.innerHTML = `
          <img src="${u.image}" alt="${u.name}" class="undergrad-image" />
          <div class="undergrad-info">
            <h3>${u.name}</h3>
            <p><strong>Program:</strong> ${u.program}</p>
            <p><strong>Year:</strong> ${u.year}</p>
            <p>${u.bio}</p>
          </div>
        `;
        grid.appendChild(card);
      });
    }

    searchInput.addEventListener('input', () => {
      renderUndergraduates(searchInput.value, yearFilter.value);
    });
    yearFilter.addEventListener('change', () => {
      renderUndergraduates(searchInput.value, yearFilter.value);
    });
  }
});

// Newsletter Subscription Script
document.addEventListener('DOMContentLoaded', () => {
  const newsletterForm = document.querySelector('.newsletter');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const emailInput = this.querySelector('input[type="email"]');
      const email = emailInput.value.trim();

      if (!email || !validateEmail(email)) {
        alert('Please enter a valid email address.');
        return;
      }

      alert('✅ Thank you for subscribing to our newsletter!');
      emailInput.value = '';
    });

    function validateEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
  }
});