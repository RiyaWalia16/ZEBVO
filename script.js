var TRANSLATIONS = {
  en: { total: "Total Posts", positive: "Positive", negative: "Negative", neutral: "Neutral", showing: "Showing", posts: "posts", no_results: "No posts found.", lang_msg: "Language: English" },
  hi: { total: "कुल पोस्ट", positive: "सकारात्मक", negative: "नकारात्मक", neutral: "तटस्थ", showing: "दिखाया जा रहा है", posts: "पोस्ट", no_results: "कोई पोस्ट नहीं मिली।", lang_msg: "भाषा: हिंदी" },
  pa: { total: "ਕੁੱਲ ਪੋਸਟਾਂ", positive: "ਸਕਾਰਾਤਮਕ", negative: "ਨਕਾਰਾਤਮਕ", neutral: "ਨਿਰਪੱਖ", showing: "ਦਿਖਾਇਆ ਜਾ ਰਿਹਾ ਹੈ", posts: "ਪੋਸਟਾਂ", no_results: "ਕੋਈ ਪੋਸਟ ਨਹੀਂ ਮਿਲੀ।", lang_msg: "ਭਾਸ਼ਾ: ਪੰਜਾਬੀ" },
  es: { total: "Total publicaciones", positive: "Positivo", negative: "Negativo", neutral: "Neutral", showing: "Mostrando", posts: "publicaciones", no_results: "No se encontraron publicaciones.", lang_msg: "Idioma: Español" },
  fr: { total: "Total publications", positive: "Positif", negative: "Négatif", neutral: "Neutre", showing: "Affichage de", posts: "publications", no_results: "Aucune publication trouvée.", lang_msg: "Langue: Français" }
};

var PLATFORM_ICONS = {
  "Twitter/X": "bi-twitter-x",
  "Reddit":    "bi-reddit",
  "YouTube":   "bi-youtube",
  "LinkedIn":  "bi-linkedin",
  "Facebook":  "bi-facebook",
  "Instagram": "bi-instagram"
};

var allPosts        = [];   
var currentLang     = "en"; 

var searchQuery     = "";
var filterPlatform  = "";
var filterCategory  = "";
var filterSentiment = "";
var sortBy          = "date";


document.addEventListener("DOMContentLoaded", function () {

  fetch("data.json")
    .then(function (res) { return res.json(); })
    .then(function (data) {
      allPosts = data;

      document.getElementById("lastUpdated").textContent =
        "Last updated: " + new Date().toLocaleTimeString("en-IN");

      updateStats();   
      renderCards();   
      attachEvents();  
    })
    .catch(function () {
      showToast("Could not load data.json. Please use Live Server to run this project.");
    });

});


function attachEvents() {

  document.getElementById("searchInput").addEventListener("input", function () {
    searchQuery = this.value.toLowerCase().trim();
    renderCards();
  });

  document.getElementById("filterPlatform").addEventListener("change", function () {
    filterPlatform = this.value;
    renderCards();
  });

  document.getElementById("filterCategory").addEventListener("change", function () {
    filterCategory = this.value;
    renderCards();
  });

  document.getElementById("filterSentiment").addEventListener("change", function () {
    filterSentiment = this.value;
    renderCards();
  });

  document.getElementById("sortBy").addEventListener("change", function () {
    sortBy = this.value;
    renderCards();
  });

  document.getElementById("btnTranslate").addEventListener("click", function (e) {
    e.stopPropagation(); 
    document.getElementById("langDropdown").classList.toggle("open");
  });

  document.querySelectorAll(".lang-option").forEach(function (option) {
    option.addEventListener("click", function () {
      changeLanguage(this.dataset.lang);
      document.getElementById("langDropdown").classList.remove("open");
    });
  });

  document.addEventListener("click", function () {
    document.getElementById("langDropdown").classList.remove("open");
  });

}

function renderCards() {

  var posts = allPosts.slice();

  if (searchQuery !== "") {
    posts = posts.filter(function (post) {
      return post.title.toLowerCase().includes(searchQuery)    ||
             post.summary.toLowerCase().includes(searchQuery)  ||
             post.category.toLowerCase().includes(searchQuery) ||
             post.platform.toLowerCase().includes(searchQuery) ||
             post.region.toLowerCase().includes(searchQuery);
    });
  }

  if (filterPlatform  !== "") posts = posts.filter(function (p) { return p.platform  === filterPlatform;  });
  if (filterCategory  !== "") posts = posts.filter(function (p) { return p.category  === filterCategory;  });
  if (filterSentiment !== "") posts = posts.filter(function (p) { return p.sentiment === filterSentiment; });

  posts = sortPosts(posts);

  var t = TRANSLATIONS[currentLang];
  document.getElementById("resultCount").innerHTML =
    t.showing + " <strong>" + posts.length + "</strong> " + t.posts;

  if (posts.length === 0) {
    showEmptyState();
  } else {
    drawGrid(posts);
  }
}

function sortPosts(posts) {

  if (sortBy === "date") {
    posts.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

  } else if (sortBy === "engagement") {
    posts.sort(function (a, b) { return (parseInt(b.engagement) || 0) - (parseInt(a.engagement) || 0); });

  } else if (sortBy === "platform") {
    posts.sort(function (a, b) { return a.platform.localeCompare(b.platform); });
  }

  return posts;
}

function drawGrid(posts) {
  var html = '<div class="row g-3">';

  posts.forEach(function (post) {
    html += '<div class="col-12 col-sm-6 col-xl-4">' + buildCard(post) + '</div>';
  });

  html += '</div>';
  document.getElementById("postsContainer").innerHTML = html;
}

function buildCard(post) {

  var platformKey   = post.platform.toLowerCase().replace("/", "").replace(" ", "");
  var platformClass = "platform-" + platformKey;
  var sentimentClass = "sentiment-" + post.sentiment.toLowerCase();

  var icon = PLATFORM_ICONS[post.platform] || "bi-globe";

  var displayDate = new Date(post.date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });

  return (
    '<div class="post-card">' +

      '<div class="post-card-top">' +
        '<span class="platform-chip ' + platformClass + '">' +
          '<i class="bi ' + icon + '"></i> ' + post.platform +
        '</span>' +
        '<span class="post-date"><i class="bi bi-calendar3"></i> ' + displayDate + '</span>' +
      '</div>' +

      '<h6 class="post-title">'  + post.title   + '</h6>' +
      '<p class="post-summary">' + post.summary + '</p>' +

      '<div class="post-badges">' +
        '<span class="badge-cat">' + post.category + '</span>' +
        '<span class="badge-sentiment ' + sentimentClass + '">' + post.sentiment + '</span>' +
      '</div>' +

      '<div class="post-card-footer">' +
        '<span class="post-region"><i class="bi bi-geo-alt"></i> '    + post.region     + '</span>' +
        '<span class="post-engagement"><i class="bi bi-bar-chart"></i> ' + post.engagement + '</span>' +
      '</div>' +

    '</div>'
  );
}

function showEmptyState() {
  var t = TRANSLATIONS[currentLang];
  document.getElementById("postsContainer").innerHTML =
    '<div class="pp-empty">' +
      '<span class="empty-icon">🔍</span>' +
      '<h5>' + t.no_results + '</h5>' +
      '<p>Try clearing a filter or changing your search term.</p>' +
    '</div>';
}
function updateStats() {
  var total    = allPosts.length;
  var positive = allPosts.filter(function (p) { return p.sentiment === "Positive"; }).length;
  var negative = allPosts.filter(function (p) { return p.sentiment === "Negative"; }).length;
  var neutral  = allPosts.filter(function (p) { return p.sentiment === "Neutral";  }).length;

  animateCount("statTotal",    total);
  animateCount("statPositive", positive);
  animateCount("statNegative", negative);
  animateCount("statNeutral",  neutral);
}

function animateCount(elementId, target) {
  var el      = document.getElementById(elementId);
  var current = 0;
  var step    = Math.ceil(target / 20);

  var timer = setInterval(function () {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 40);
}

function changeLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;

  var t = TRANSLATIONS[lang];
  var langShortNames = { en: "EN", hi: "HI", pa: "PA", es: "ES", fr: "FR" };

  document.getElementById("statTotal").closest(".stat-card").querySelector(".stat-label").textContent    = t.total;
  document.getElementById("statPositive").closest(".stat-card").querySelector(".stat-label").textContent = t.positive;
  document.getElementById("statNegative").closest(".stat-card").querySelector(".stat-label").textContent = t.negative;
  document.getElementById("statNeutral").closest(".stat-card").querySelector(".stat-label").textContent  = t.neutral;

  document.getElementById("activeLangLabel").textContent = langShortNames[lang] || "EN";

  document.querySelectorAll(".lang-option").forEach(function (opt) {
    opt.classList.toggle("active", opt.dataset.lang === lang);
  });

  renderCards(); 
  showToast("🌐 " + t.lang_msg);
}


function showToast(message) {
  var toast = document.createElement("div");
  toast.className   = "pp-toast";
  toast.textContent = message;
  document.getElementById("toastWrap").appendChild(toast);

  setTimeout(function () {
    toast.style.opacity    = "0";
    toast.style.transition = "opacity 0.4s";
    setTimeout(function () { toast.remove(); }, 400);
  }, 3000);
}