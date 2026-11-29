const SUPABASE_URL = "https://yonhqkjnonygeqdyutiw.supabase.co";
const SUPABASE_KEY = "sb_publishable_85igzGFOPWb0gn2rbj7aNQ_7XnedNj6";

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const ART_COUNT = 17;
const gallery = document.getElementById("gallery");
const visitCount = document.getElementById("visitCount");
const reactionCount = document.getElementById("reactionCount");

let siteData = {
  visits: 0,
  likes: 0,
  art_likes: {},
};

function getOrCreateUserId() {
  let uid = localStorage.getItem("well1367_uid");

  if (!uid) {
    uid =
      "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    localStorage.setItem("well1367_uid", uid);
  }

  return uid;
}

for (let i = 1; i <= ART_COUNT; i++) {
  const artId = "art" + i;

  const item = document.createElement("div");
  item.className = "item";

  item.innerHTML = `
        <img src="images/art${i}.webp" alt="Арт ${i}">
        <div class="like-bar">
          <button class="like-button" data-art="${artId}">
            <img class="like-icon" src="images/like-off.webp" alt="">
            <span class="like-count">0</span>
          </button>
        </div>
      `;

  gallery.appendChild(item);
}

async function loadSiteData() {
  const uid = getOrCreateUserId();

  const { data, error } = await sb.rpc("get_site_data", {
    p_user_id: uid,
  });

  if (error) {
    console.error("Ошибка загрузки:", error);
    return;
  }

  siteData = data;

  visitCount.textContent = siteData.visits;
  reactionCount.textContent = siteData.likes;

  document.querySelectorAll(".like-button").forEach((button) => {
    const artId = button.dataset.art;
    const info = siteData.art_likes[artId] || {};
    const liked = Boolean(info.liked);
    const count = Number(info.count || 0);

    button.classList.toggle("liked", liked);
    button.querySelector(".like-icon").src = liked
      ? "images/like-on.webp"
      : "images/like-off.webp";

    button.querySelector(".like-count").textContent = count;
  });
}

async function addVisit() {
  if (sessionStorage.getItem("well1367_visit_counted")) {
    return;
  }

  sessionStorage.setItem("well1367_visit_counted", "true");

  const { data, error } = await sb.rpc("add_visit");

  if (!error) {
    siteData.visits = data;
    visitCount.textContent = data;
  }
}

document.addEventListener("click", async (event) => {
  const button = event.target.closest(".like-button");

  if (!button) return;

  const artId = button.dataset.art;
  const uid = getOrCreateUserId();

  const { data, error } = await sb.rpc("toggle_like", {
    p_art_id: artId,
    p_user_id: uid,
  });

  if (error) {
    console.error("Ошибка лайка:", error);
    alert("Лайк не сохранился. Проверь SQL в Supabase.");
    return;
  }

  siteData.art_likes[artId] = data;

  button.classList.toggle("liked", data.liked);
  button.querySelector(".like-icon").src = data.liked
    ? "images/like-on.webp"
    : "images/like-off.webp";

  button.querySelector(".like-count").textContent = data.count;

  await loadSiteData();
});

loadSiteData();
addVisit();

setInterval(loadSiteData, 10000);
