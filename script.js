document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const topicItems = document.querySelectorAll(".topic-item");
  const topicSections = document.querySelectorAll(".topic-section");
  const unitGroups = document.querySelectorAll(".unit-group");
  const unitCounter = document.getElementById("unitCounter");
  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");
  const searchResultsDiv = document.getElementById("searchResults");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("sidebar");
  const progressBar = document.getElementById("progressBar");

  // Build a search index from all sections
  const searchIndex = Array.from(topicSections).map((section) => {
    return {
      id: section.id,
      title: section.querySelector("h1").innerText,
      content: section.innerText.toLowerCase(),
      unit: section.querySelector(".unit-tag").innerText,
    };
  });

  // Navigation Logic
  function switchTopic(topicId) {
    // Update active states in Sidebar
    topicItems.forEach((item) => {
      item.classList.remove("active");
      if (item.dataset.topic === topicId) {
        item.classList.add("active");

        // Update Unit Counter in topbar
        const parentUnit = item.closest(".unit-group");
        if (parentUnit) {
          unitCounter.innerText = `Unit ${parentUnit.dataset.unit} / 5`;
        }
      }
    });

    // Show correct section, hide others and search results
    searchResultsDiv.classList.add("hidden");
    topicSections.forEach((section) => {
      if (section.id === topicId) {
        section.classList.remove("hidden");
      } else {
        section.classList.add("hidden");
      }
    });

    // Close mobile sidebar if open
    sidebar.classList.remove("mobile-open");
    window.scrollTo(0, 0);
  }

  // Sidebar Clicks (Topics)
  topicItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      switchTopic(item.dataset.topic);
    });
  });

  // Accordion Logic for Units
  unitGroups.forEach((group) => {
    const label = group.querySelector(".unit-label");
    label.addEventListener("click", () => {
      // Toggle current
      group.classList.toggle("active");
    });
  });

  // Search Logic
  function handleSearch(query) {
    const q = query.toLowerCase().trim();
    if (q.length < 2) {
      searchResultsDiv.classList.add("hidden");
      // Re-show the currently active topic
      const activeTopic = document.querySelector(".topic-item.active");
      if (activeTopic) switchTopic(activeTopic.dataset.topic);
      return;
    }

    // Hide all normal sections
    topicSections.forEach((s) => s.classList.add("hidden"));

    // Filter index
    const results = searchIndex.filter((item) => item.content.includes(q));

    // Render results
    searchResultsDiv.innerHTML = `<h2>Search Results for "${query}"</h2><p style="color: var(--text-muted); margin-bottom: 20px;">Found ${results.length} matching topics.</p>`;

    if (results.length > 0) {
      results.forEach((res) => {
        const resEl = document.createElement("div");
        resEl.className = "search-result-item";
        resEl.innerHTML = `<h3>${res.title} <span style="font-size: 0.7rem; background: var(--border); padding: 2px 6px; border-radius: 4px; color: var(--text-main); margin-left: 8px;">${res.unit}</span></h3>
                           <p>Click to view this topic...</p>`;
        resEl.addEventListener("click", () => {
          searchInput.value = ""; // clear search
          switchTopic(res.id);
        });
        searchResultsDiv.appendChild(resEl);
      });
    } else {
      searchResultsDiv.innerHTML += `<p>No matches found. Try different keywords like "polymorphism", "array", or "jdbc".</p>`;
    }

    searchResultsDiv.classList.remove("hidden");
  }

  searchInput.addEventListener("input", (e) => {
    handleSearch(e.target.value);
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    handleSearch("");
  });

  // Mobile Sidebar Toggle
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("mobile-open");
  });

  // Scroll Progress Bar
  window.addEventListener("scroll", () => {
    const winScroll =
      document.body.scrollTop || document.documentElement.scrollTop;
    const height =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    progressBar.style.width = scrolled + "%";
  });
});

// Global Copy Function for the onclick handlers
window.copyCode = function (button) {
  const codeBlock = button.parentElement.nextElementSibling.innerText;

  navigator.clipboard
    .writeText(codeBlock)
    .then(() => {
      const originalText = button.innerText;
      button.innerText = "Copied!";
      button.style.background = "#10b981";

      setTimeout(() => {
        button.innerText = originalText;
        button.style.background = "rgba(255,255,255,0.1)";
      }, 2000);
    })
    .catch((err) => {
      console.error("Failed to copy!", err);
      button.innerText = "Error";
    });
};
