/* ============================================================
   WE DIE YOUNG — main.js（表示プログラム）
   ★ 通常はこのファイルを編集する必要はありません。
     コンテンツの更新はすべて js/data.js で行ってください。
   ============================================================ */

(function () {
  "use strict";

  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));

  let io; // IntersectionObserver（observeRevealsで使用）
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // CSSのモーショントークンと、閉じ切った後のDOM状態変更を同期する
  const cssTimeMs = (name, fallback) => {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    if (!value) return fallback;
    if (value.endsWith("ms")) return Number.parseFloat(value) || fallback;
    if (value.endsWith("s")) return (Number.parseFloat(value) || 0) * 1000;
    return fallback;
  };
  const materialDuration = () => reducedMotion ? 0 : cssTimeMs("--dur-med", 320);

  // トリガーの中心を、アニメーションする面の座標系へ変換する
  const setMaterialOrigin = (surface, trigger) => {
    if (!surface) return;
    surface.style.transformOrigin = "center";
    const surfaceRect = surface.getBoundingClientRect();
    if (!surfaceRect.width || !surfaceRect.height) {
      return;
    }
    const triggerRect = trigger && typeof trigger.getBoundingClientRect === "function"
      ? trigger.getBoundingClientRect()
      : null;
    const pointX = triggerRect ? triggerRect.left + triggerRect.width / 2 : innerWidth / 2;
    const pointY = triggerRect ? triggerRect.top + triggerRect.height / 2 : innerHeight / 2;
    const surfaceWidth = surface.offsetWidth || surfaceRect.width;
    const surfaceHeight = surface.offsetHeight || surfaceRect.height;
    const originX = Math.max(0, Math.min(
      surfaceWidth,
      ((pointX - surfaceRect.left) / surfaceRect.width) * surfaceWidth
    ));
    const originY = Math.max(0, Math.min(
      surfaceHeight,
      ((pointY - surfaceRect.top) / surfaceRect.height) * surfaceHeight
    ));
    surface.style.transformOrigin = `${originX}px ${originY}px`;
  };

  const esc = (s) =>
    String(s || "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  /* ============================================================
     言語切替（日本語 / 英語）
     ★ data.js のテキストの隣に「項目名_en」を足すと英語表示で使われます。
       例:  description: "日本語",  description_en: "English"
       _en が無い項目は、英語表示でも日本語のまま表示されます（崩れません）。
     ============================================================ */
  const LANG = localStorage.getItem("wdy-lang") === "en" ? "en" : "ja";
  document.documentElement.lang = LANG;

  // data.jsの項目を、現在の言語に応じて取り出す（_enが無ければ日本語を返す）
  // 文字列でも配列でもそのまま扱えます。
  const t = (o, k) => {
    if (!o) return "";
    const v = LANG === "en" && o[k + "_en"] != null ? o[k + "_en"] : o[k];
    return v == null ? "" : v;
  };

  // 画面のUI文言（ボタン・ラベル・空欄メッセージ等）の日英辞書
  const UI = {
    ja: {
      "catalog-all": "全作品を見る →",
      "view-all": "すべて見る →",
      "tab-upcoming": "これから",
      "tab-archive": "過去",
      "filter-all": "すべて",
      "form-category": "お問い合わせ種別",
      "form-opt-demo": "デモ応募（Demo Submission）",
      "form-opt-booking": "出演依頼（Booking）",
      "form-opt-license": "ライセンス相談（Licensing）",
      "form-opt-other": "その他（Other）",
      "form-name": "お名前 / Artist Name",
      "form-email": "メールアドレス",
      "form-message": "内容（デモの場合はSoundCloud等のリンクを記載）",
      "form-submit": "送信する",
      "form-compose": "メールを作成",
      "mail-help": "まだ送信されていません。開いたメールアプリから送信してください。開かない場合は、Gmailを使うか、内容をコピーして次の宛先へお送りください。",
      "mail-gmail": "Gmailで開く",
      "mail-copy": "内容をコピー",
      "mail-copy-address": "宛先をコピー",
      "copied": "コピーしました",
      "copy-fail": "コピーできませんでした",
      "show-more": "もっと見る",
      "form-demo-note": "※ デモ応募は非公開リンク（SoundCloud private link等）でお送りください。",
      "form-reply-note": "いただいたメッセージはすべて拝見いたしますが、内容により必ずしも回答・返信することをお約束するものではありません。あらかじめご了承いただいたうえでご利用ください。",
      "burger": "メニューを開閉",
      "close": "閉じる",
      "prev": "前の写真",
      "next": "次の写真",
      "releases-soon": "リリースは近日公開",
      "releases-none": "このカテゴリのリリースはまだありません",
      "events-soon": "新しいイベントは近日発表",
      "events-none-past": "過去のイベントはまだありません",
      "news-none": "ニュースはまだありません",
      "artists-soon": "近日公開",
      "view-report": "レポートを見る",
      "read-more": "もっと読む →",
      "tickets": "チケット",
      "guestlist": "ゲストリスト登録（DM）",
      "tickets-under18": "チケット（UNDER18）",
      "tickets-ra": "チケット（RA）",
      "aftermovie": "アフタームービー",
      "sent-ok": "送信しました。返信をお待ちください。",
      "sent-fail": "送信に失敗しました。時間をおいて再度お試しください。",
      "sent-fail-mail": "送信に失敗しました。メールでご連絡ください。",
      "mail-name": "お名前", "mail-email": "メール", "mail-type": "種別",
      "subj-demo": "デモ応募", "subj-booking": "出演依頼",
      "subj-license": "ライセンス相談", "subj-other": "お問い合わせ"
    },
    en: {
      "catalog-all": "View all →",
      "view-all": "View all →",
      "tab-upcoming": "Upcoming",
      "tab-archive": "Archive",
      "filter-all": "All",
      "form-category": "Inquiry type",
      "form-opt-demo": "Demo Submission",
      "form-opt-booking": "Booking",
      "form-opt-license": "Licensing",
      "form-opt-other": "Other",
      "form-name": "Name / Artist Name",
      "form-email": "Email address",
      "form-message": "Message (for demos, include a SoundCloud link, etc.)",
      "form-submit": "Send Message",
      "form-compose": "Write email",
      "mail-help": "Your message has not been sent yet. Please send it from the email app that opened. If nothing opened, use Gmail or copy the message and send it to this address.",
      "mail-gmail": "Open in Gmail",
      "mail-copy": "Copy message",
      "mail-copy-address": "Copy address",
      "copied": "Copied",
      "copy-fail": "Could not copy",
      "show-more": "Show more",
      "form-demo-note": "* Please send demos as a private link (e.g. a SoundCloud private link).",
      "form-reply-note": "Please be aware that we will read all messages received, but we do not necessarily promise to respond or reply depending on the content. Thank you for your understanding.",
      "burger": "Toggle menu",
      "close": "Close",
      "prev": "Previous photo",
      "next": "Next photo",
      "releases-soon": "Releases coming soon",
      "releases-none": "No releases in this category yet",
      "events-soon": "New events will be announced soon",
      "events-none-past": "No past events yet",
      "news-none": "No news yet",
      "artists-soon": "Coming soon",
      "view-report": "View report",
      "read-more": "Read more →",
      "tickets": "Tickets",
      "guestlist": "Join the guest list (DM)",
      "tickets-under18": "Tickets (Under 18)",
      "tickets-ra": "Tickets (RA)",
      "aftermovie": "Aftermovie",
      "sent-ok": "Message sent. We'll be in touch soon.",
      "sent-fail": "Failed to send. Please try again later.",
      "sent-fail-mail": "Failed to send. Please reach us by email.",
      "mail-name": "Name", "mail-email": "Email", "mail-type": "Type",
      "subj-demo": "Demo Submission", "subj-booking": "Booking",
      "subj-license": "Licensing", "subj-other": "Inquiry"
    }
  };
  const ui = (k) => (UI[LANG] && UI[LANG][k] != null ? UI[LANG][k] : (UI.ja[k] || ""));

  // 日本語の文字（ひらがな・カタカナ・漢字）を含むか判定
  const hasJP = (s) => /[぀-ヿ一-鿿]/.test(s || "");

  // ニュース記事本文の段落を、表示言語に合わせて選ぶ。
  // ・article_en が指定されていればそれを使用
  // ・無ければ、英語表示のときは日本語を含む段落を除外（英文・トラックリスト等は残す）
  // ・日本語表示のときは article をそのまま表示
  const newsArticle = (n) => {
    const ja = (n && n.article) || [];
    if (LANG !== "en") return ja;
    if (n && n.article_en) return n.article_en;
    return ja.filter((p) => !hasJP(p));
  };

  // 静的HTMLのdata-i18n要素に文言を反映
  $$("[data-i18n]").forEach((el) => { el.textContent = ui(el.dataset.i18n); });
  $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", ui(el.dataset.i18nAria)); });

  // 言語切替ボタン：現在の言語をハイライトし、クリックで切替（保存して再読込）
  const langToggle = $("#lang-toggle");
  if (langToggle) {
    $$("#lang-toggle [data-lang]").forEach((s) =>
      s.classList.toggle("on", s.dataset.lang === LANG)
    );
    langToggle.addEventListener("click", () => {
      localStorage.setItem("wdy-lang", LANG === "en" ? "ja" : "en");
      location.reload();
    });
  }

  const fmtDate = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${y}.${m}.${d}`;
  };

  // data.jsの英大文字の種別（COMPILATION等）を表示用に整える。EP等の2文字略語はそのまま
  const typeLabel = (s) => {
    const v = String(s || "");
    return v.length <= 2 ? v : v.charAt(0) + v.slice(1).toLowerCase();
  };

  // リンクのキー名（stream / buy cd / x 等）→ ボタンに出す表記
  const LINK_LABELS = {
    stream: "Stream", bandcamp: "Bandcamp", gumroad: "Gumroad", "buy cd": "Buy CD",
    x: "X", instagram: "Instagram", youtube: "YouTube", spotify: "Spotify",
    discord: "Discord", store: "Store", soundcloud: "SoundCloud"
  };
  // ジャケットを押したときに開くリンク（配信 → Bandcamp → Gumroad の順）
  const mainLink = (r) => (r.links && (r.links.stream || r.links.bandcamp || r.links.gumroad)) || "";

  // 一覧の各項目に日付ベースのID（例: 2026-09-19 / 同日2件目は 2026-09-19-2）を付ける。
  // 新しい項目は上に足す運用なので、下から数えて既存のURLが変わらないようにする
  const itemIds = (list) => {
    const count = {};
    const ids = new Map();
    [...list].reverse().forEach((x) => {
      count[x.date] = (count[x.date] || 0) + 1;
      ids.set(x, count[x.date] > 1 ? `${x.date}-${count[x.date]}` : x.date);
    });
    return ids;
  };
  const newsIds = itemIds(NEWS);
  const eventIds = itemIds(EVENTS);
  const findById = (ids, id) => [...ids.keys()].find((x) => ids.get(x) === id);

  const linkLabel = (k) => LINK_LABELS[String(k).toLowerCase()] || typeLabel(k);

  const linkBtns = (links) =>
    Object.entries(links || {})
      .filter(([, url]) => url)
      .map(
        ([name, url]) =>
          `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(linkLabel(name))}</a>`
      )
      .join("");

  /* ---------- SEO: data.jsの内容をmetaに反映 ---------- */
  document.title = `${SITE.siteName} | ${t(SITE, "taglineSub")}`;
  const setMeta = (sel, val) => { const el = $(sel); if (el && val) el.setAttribute("content", val); };
  setMeta('meta[name="description"]', t(SITE, "description"));
  setMeta('meta[property="og:title"]', `${SITE.siteName} | ${t(SITE, "taglineSub")}`);
  setMeta('meta[property="og:description"]', t(SITE, "description"));
  setMeta('meta[property="og:url"]', SITE.siteUrl);
  setMeta('meta[property="og:image"]', SITE.siteUrl.replace(/\/$/, "") + "/assets/images/ogp.png");
  setMeta('meta[name="twitter:image"]', SITE.siteUrl.replace(/\/$/, "") + "/assets/images/ogp.png");

  /* ---------- リリース描画 ---------- */
  const releaseCard = (r) => `
    <article class="release-card reveal">
      <a class="release-cover"${mainLink(r) ? ` href="${esc(mainLink(r))}" target="_blank" rel="noopener"` : ""} tabindex="-1"><img src="${esc(r.cover)}" alt="${esc(r.title)} — ${esc(r.artist)}" loading="lazy"></a>
      <div class="release-body">
        <span class="tag">${esc(typeLabel(r.type))}</span>
        <h3 class="release-title">${esc(r.title)}</h3>
        <p class="release-artist">${esc(r.artist)}</p>
        <p class="release-date">${fmtDate(r.date)}</p>
        ${t(r, "description") ? `<p class="release-desc">${esc(t(r, "description"))}</p>` : ""}
        <div class="release-links">${linkBtns(r.links)}</div>
      </div>
    </article>`;

  const sortedReleases = [...RELEASES].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  // HOME: フィーチャード（最新1作）
  if (sortedReleases.length) {
    const f = sortedReleases[0];
    $("#featured-cover").src = f.cover;
    $("#featured-cover").alt = `${f.title} — ${f.artist}`;
    if (mainLink(f)) $("#featured-cover-link").href = mainLink(f);
    $("#featured-title").textContent = f.title;
    $("#featured-artist").innerHTML = `<b>${esc(f.artist)}</b> &nbsp;/&nbsp; ${esc(typeLabel(f.type))} &nbsp;/&nbsp; ${fmtDate(f.date)}`;
    $("#featured-desc").textContent = t(f, "description") || "";
    $("#featured-links").innerHTML = linkBtns(f.links);
  }
  // ホームを初めて開いたときだけ、作品カードと静止した粒子を生成する。
  const initCatalog = () => {
    const stage = $("#catalog");
    const pin = $(".catalog__pin", stage);
    const reel = $(".catalog__reel", stage);
    const track = $(".catalog__track", stage);
    const year = $(".catalog__year", stage);
    const bar = $(".catalog__progress", stage);
    const blur = $("#catalog-blur feGaussianBlur", stage);
    const items = [...sortedReleases].reverse();
    stage.style.setProperty("--n", items.length);
    if (!items.length) return () => {};
    year.textContent = items[0].date.slice(0, 4);
    track.innerHTML = items.map(r => `
      <li class="catalog__card">
        <a href="${esc(r.links.stream || r.links.bandcamp || r.links.gumroad)}" target="_blank" rel="noopener">
          <span class="catalog__cover"><img src="${esc(r.cover)}" alt="${esc(r.title)} — ${esc(r.artist)}" loading="lazy" decoding="async"></span>
          <span class="catalog__title">${esc(r.title)}</span>
          <span class="catalog__artist">${esc(r.artist)}</span>
        </a>
      </li>`).join("");
    const cards = Array.from(track.children);
    const images = cards.map(card => $("img", card));
    let preloadCenter = -1;
    const preloadNearby = index => {
      if (index === preloadCenter) return;
      preloadCenter = index;
      const end = Math.min(images.length - 1, index + 8);
      for (let i = Math.max(0, index - 8); i <= end; i++) {
        if (images[i].loading !== "eager") images[i].loading = "eager";
      }
    };
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const noise = ctx.createImageData(128, 128);
      for (let i = 0; i < noise.data.length; i += 4) {
        noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = Math.random() * 255;
        noise.data[i + 3] = 255;
      }
      ctx.putImageData(noise, 0, 0);
      pin.style.setProperty("--catalog-grain", `url("${canvas.toDataURL()}")`);
    }

    const mobile = matchMedia("(max-width: 767px)");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover)");
    const clamp = value => Math.max(0, Math.min(1, value));
    let centers, travel, focus, width, reelLeft, halfCard;
    let active = false, frame = 0, previousX = null, velocity = 0;
    const measure = () => {
      width = window.innerWidth;
      focus = width * (mobile.matches ? .5 : .55);
      reelLeft = reel.offsetLeft;
      halfCard = cards[0].offsetWidth / 2;
      // 変形前の中心を保存し、スクロール中のカード別レイアウト測定を避ける。
      centers = cards.map(card => card.offsetLeft + halfCard);
      travel = centers[centers.length - 1] - centers[0];
      previousX = null;
      velocity = 0;
    };

    const draw = () => {
      const rect = stage.getBoundingClientRect();
      const p = clamp(-rect.top / Math.max(1, rect.height - innerHeight));
      const k = clamp((p - .04) / .92);
      const x = focus - reelLeft - centers[0] - travel * k;
      const moved = x !== previousX;
      velocity += ((previousX === null ? 0 : x - previousX) - velocity) * .2;
      previousX = x;
      const b = !mobile.matches && hover.matches && !reduce.matches
        ? Math.min(6, Math.abs(velocity) * .18) : 0;
      const deviation = b >= .4 ? `${b.toFixed(2)} 0` : "0 0";
      const blurChanged = blur.getAttribute("stdDeviation") !== deviation;
      if (blurChanged) blur.setAttribute("stdDeviation", deviation);
      if (moved || blurChanged) {
        track.style.transform = `translate3d(${x}px, 0, 0)`;
        bar.style.transform = `scaleX(${k})`;
        let nearest = 0, best = Infinity;
        cards.forEach((card, i) => {
          const center = reelLeft + centers[i] + x;
          const off = (center - focus) / width;
          const a = clamp(Math.abs(off) * 1.6);
          const scale = 1 - a * .1;
          if (moved) {
            card.style.opacity = 1 - a * .6;
            card.style.transform = `scale(${scale})`;
            images[i].style.transform = reduce.matches ? "" : `translate3d(${-40 * off}px, 0, 0) scale(1.12)`;
          }
          const visible = center + halfCard * scale > reelLeft && center - halfCard * scale < width;
          card.style.filter = b >= .4 && visible ? "url(#catalog-blur)" : "";
          if (Math.abs(off) < best) {
            best = Math.abs(off);
            nearest = i;
          }
        });
        preloadNearby(nearest);
        const nextYear = items[nearest].date.slice(0, 4);
        if (year.textContent !== nextYear) year.textContent = nextYear;
      }
      frame = requestAnimationFrame(draw);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      velocity = 0;
      previousX = null;
      blur.setAttribute("stdDeviation", "0 0");
      cards.forEach(card => card.style.removeProperty("filter"));
    };
    const observer = new IntersectionObserver(entries => {
      if (!active) return;
      if (entries[entries.length - 1].isIntersecting) {
        if (preloadCenter === -1) preloadNearby(0);
        if (!frame) frame = requestAnimationFrame(draw);
      } else if (frame) stop();
    }, { rootMargin: "100% 0px" });

    track.addEventListener("focusin", event => {
      if (!active || !event.target.matches("a:focus-visible")) return;
      const i = cards.indexOf(event.target.closest("li"));
      const k = travel ? (centers[i] - centers[0]) / travel : 0;
      const rect = stage.getBoundingClientRect();
      // ブラウザがフォーカス先を表示するために動かした内側のスクロールも戻す。
      pin.scrollLeft = pin.scrollTop = 0;
      window.scrollTo({ top: scrollY + rect.top + (.04 + .92 * k) * (rect.height - innerHeight), behavior: "instant" });
    });

    return enabled => {
      if (enabled === active) return;
      active = enabled;
      if (enabled) {
        measure();
        window.addEventListener("resize", measure);
        reduce.addEventListener("change", measure);
        hover.addEventListener("change", measure);
        observer.observe(stage);
      } else {
        observer.disconnect();
        window.removeEventListener("resize", measure);
        reduce.removeEventListener("change", measure);
        hover.removeEventListener("change", measure);
        stop();
      }
    };
  };
  let setCatalogActive;

  // HOME: VIDEO（YouTube埋め込み）
  // 各種YouTube URL形式から動画IDを取り出す（watch?v= / youtu.be/ / embed/ / shorts/）
  const youtubeId = (url) => {
    if (!url) return "";
    const m = String(url).match(
      /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
    );
    return m ? m[1] : "";
  };
  const videoSection = document.querySelector(".video-section");
  const vid = youtubeId(SITE.featuredVideo);
  if (vid) {
    $("#home-video").innerHTML =
      `<iframe src="https://www.youtube.com/embed/${vid}?rel=0" title="WE DIE YOUNG video" ` +
      `loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ` +
      `referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    const ytLink = $("#video-yt-link");
    if (ytLink) ytLink.href = (SITE.socials && SITE.socials.youtube) || `https://www.youtube.com/watch?v=${vid}`;
  } else if (videoSection) {
    videoSection.style.display = "none";   // URL未設定/不正なら欄ごと非表示
  }

  // RELEASESページ + フィルター
  const RELEASES_STEP = 12;   // 最初に出す件数。「もっと見る」でも同じ件数ずつ足す
  const typeSlug = (type) => type.toLowerCase().replace(/\s+/g, "-");
  const releaseMore = $("#release-more");
  let releaseType = "";
  let releaseList = [];
  let releaseShown = 0;

  const showMoreReleases = () => {
    const next = releaseList.slice(releaseShown, releaseShown + RELEASES_STEP);
    $("#release-grid").insertAdjacentHTML("beforeend", next.map(releaseCard).join(""));
    releaseShown += next.length;
    releaseMore.hidden = releaseShown >= releaseList.length;
    observeReveals();
  };

  const renderReleases = (type) => {
    if (type === releaseType) return;
    releaseType = type;
    releaseList = type === "ALL" ? sortedReleases : sortedReleases.filter((r) => r.type === type);
    releaseShown = 0;
    $("#release-grid").innerHTML = releaseList.length ? "" : `<p class="empty">${ui("releases-none")}</p>`;
    showMoreReleases();
    $$("#release-filters button").forEach((x) => x.classList.toggle("on", x.dataset.type === type));
  };

  releaseMore.addEventListener("click", () => {
    const first = releaseShown;
    showMoreReleases();
    const link = $(".release-links a", $("#release-grid").children[first]);
    if (link) link.focus({ preventScroll: true });
  });

  const types = ["ALL", ...new Set(RELEASES.map((r) => r.type).filter(Boolean))];
  $("#release-filters").innerHTML = types
    .map((t, i) => `<button class="${i === 0 ? "on" : ""}" data-type="${esc(t)}">${esc(t === "ALL" ? ui("filter-all") : typeLabel(t))}</button>`)
    .join("");
  $$("#release-filters button").forEach((b) =>
    b.addEventListener("click", () => {
      const type = b.dataset.type;
      history.replaceState(null, "", type === "ALL" ? "#releases" : `#releases/${typeSlug(type)}`);
      renderReleases(type);
    })
  );
  renderReleases("ALL");

  /* ---------- イベント描画（日付で自動振り分け） ---------- */
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = EVENTS.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = EVENTS.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));

  const eventCard = (e, isPast) => `
    <article class="event-card reveal ${isPast ? "past" : ""}">
      <div class="event-flyer"><img src="${esc(e.flyer)}" alt="${esc(e.name)} flyer" loading="lazy"></div>
      <div>
        <p class="event-date-big">${fmtDate(e.date)}${t(e, "timeNote") ? ` / ${esc(t(e, "timeNote"))}` : ""}</p>
        <h3 class="event-name">${esc(e.name)}</h3>
        <p class="event-meta">${esc(t(e, "venue"))}</p>
        <div class="event-lineup">${(e.lineup || []).map((n) => `<span>${esc(n)}</span>`).join("")}</div>
        ${!isPast && e.guestListUrl ? `<a class="btn" href="${esc(e.guestListUrl)}" target="_blank" rel="noopener">${ui("guestlist")}</a>` : ""}
        ${!isPast && e.ticketUrl ? `<a class="btn" href="${esc(e.ticketUrl)}" target="_blank" rel="noopener">${ui("tickets")}</a>` : ""}
        ${!isPast && e.ticketUrlUnder18 ? `<a class="btn ghost" href="${esc(e.ticketUrlUnder18)}" target="_blank" rel="noopener">${ui("tickets-under18")}</a>` : ""}
        ${!isPast && e.ticketUrlRA ? `<a class="btn ghost" href="${esc(e.ticketUrlRA)}" target="_blank" rel="noopener">${ui("tickets-ra")}</a>` : ""}
        ${(e.report && e.report.length) || (e.gallery && e.gallery.length) ? `<button class="btn ghost event-report-btn" data-event="${esc(eventIds.get(e))}">${ui("view-report")}</button>` : ""}
      </div>
    </article>`;

  /* ---------- イベントレポート モーダル ---------- */
  const modal = $("#event-modal");
  const modalPanel = $(".event-modal-panel");
  let modalCloseTimer = null;

  let modalTrigger = null;
  const prepareModalOpen = (trigger) => {
    modalTrigger = trigger || null;
    clearTimeout(modalCloseTimer);
    modal.classList.remove("open", "closing");
    setMaterialOrigin(modalPanel, trigger);
    // 初期状態を一度確定させてからopenを付け、毎回同じ軌道で物質化させる
    void modal.offsetWidth;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalPanel.scrollTop = 0;
    $("#event-modal-close").focus({ preventScroll: true });
  };

  const openEventModal = (e, trigger) => {
    $("#event-modal-body").innerHTML = `
      <p class="event-date-big">${fmtDate(e.date)}${t(e, "timeNote") ? ` / ${esc(t(e, "timeNote"))}` : ""} — ${esc(t(e, "venue"))}</p>
      <h2 class="em-title" id="em-title">${esc(e.name)}</h2>
      ${(t(e, "report") || []).map((p) => `<p class="em-text">${esc(p)}</p>`).join("")}
      ${e.videoUrl ? `<a class="btn em-video" href="${esc(e.videoUrl)}" target="_blank" rel="noopener">${ui("aftermovie")}</a>` : ""}
      ${(t(e, "credits") && t(e, "credits").length) ? `<div class="em-credits">${t(e, "credits").map((c) => `<p>${esc(c)}</p>`).join("")}</div>` : ""}
      ${(e.gallery && e.gallery.length) ? `<div class="em-gallery">${e.gallery.map((g) => `<img src="${esc(g)}" alt="${esc(e.name)} photo" loading="lazy" role="button" tabindex="0">`).join("")}</div>` : ""}
    `;
    prepareModalOpen(trigger);
  };

  const closeEventModal = () => {
    if (!modal.classList.contains("open")) return;
    clearTimeout(modalCloseTimer);
    modal.classList.add("closing");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    modalCloseTimer = setTimeout(() => {
      modal.classList.remove("closing");
    }, materialDuration());
    if (modalTrigger) modalTrigger.focus({ preventScroll: true });
    modalTrigger = null;
  };

  // 記事・レポートはURL（#news/日付 , #events/日付）を持つ。
  // 一覧から開いたときは履歴を1つ進め、閉じるときに戻す
  let currentPage = "";
  let openedInPage = false;
  let itemTrigger = null;

  const openItem = (page, id, trigger) => {
    openedInPage = true;
    itemTrigger = trigger;
    location.hash = `#${page}/${id}`;
  };

  const requestCloseModal = () => {
    if (!modal.classList.contains("open")) return;
    if (openedInPage) {
      openedInPage = false;   // 続けて押されても1回しか戻らない
      history.back();
    } else if (/^#(news|events)\/\d/.test(location.hash)) {
      history.replaceState(null, "", currentPage === "events" ? "#events/past" : "#news");
      route();
    }
  };

  $("#event-modal-close").addEventListener("click", requestCloseModal);
  $("#event-modal-backdrop").addEventListener("click", requestCloseModal);

  // レポートボタンはカード再描画のたびに付け直す（イベント委任）
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".event-report-btn");
    if (!btn) return;
    openItem("events", btn.dataset.event, btn);
  });

  /* ---------- 写真ライトボックス（ギャラリー写真をクリックで拡大） ---------- */
  const lightbox = $("#lightbox");
  const lbImg = $("#lightbox-img");
  let lbList = [];   // 現在のギャラリーのサムネイルURL一覧
  let lbIndex = 0;
  let lbTrigger = null;
  let lightboxCloseTimer = null;

  // サムネイル(-1024x576等)から高解像度版(-scaled)のURLを導出
  const fullSizeUrl = (thumb) => thumb.replace(/-\d+x\d+(\.\w+)$/, "-scaled$1");

  const showLightbox = (i) => {
    lbIndex = (i + lbList.length) % lbList.length;
    const thumb = lbList[lbIndex];
    lightbox.classList.remove("image-ready");
    const revealImage = () => {
      setMaterialOrigin(lbImg, lbTrigger);
      void lbImg.offsetWidth;
      requestAnimationFrame(() => {
        if (lightbox.classList.contains("open")) lightbox.classList.add("image-ready");
      });
    };
    lbImg.onload = revealImage;
    lbImg.src = fullSizeUrl(thumb);
    // 高解像度版が無い場合はサムネイルにフォールバック
    lbImg.onerror = () => { lbImg.onerror = null; lbImg.src = thumb; };
    if (lbImg.complete && lbImg.naturalWidth) revealImage();
    $("#lightbox-counter").textContent = `${lbIndex + 1} / ${lbList.length}`;
    $("#lightbox-prev").style.display = lbList.length > 1 ? "" : "none";
    $("#lightbox-next").style.display = lbList.length > 1 ? "" : "none";
  };

  const openLightbox = (list, i, trigger) => {
    clearTimeout(lightboxCloseTimer);
    lbTrigger = trigger || null;
    lightbox.classList.remove("open", "closing");
    lbList = list;
    showLightbox(i);
    lbImg.style.transformOrigin = "center";
    void lightbox.offsetWidth;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    $("#lightbox-close").focus({ preventScroll: true });
  };

  const closeLightbox = () => {
    if (!lightbox.classList.contains("open")) return;
    clearTimeout(lightboxCloseTimer);
    lightbox.classList.add("closing");
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lbTrigger) lbTrigger.focus({ preventScroll: true });
    lightboxCloseTimer = setTimeout(() => {
      lightbox.classList.remove("closing");
      lightbox.classList.remove("image-ready");
      lbImg.onload = null;
      lbImg.onerror = null;
      lbImg.removeAttribute("src");
      lbTrigger = null;
    }, materialDuration());
  };

  $("#lightbox-close").addEventListener("click", closeLightbox);
  $("#lightbox-prev").addEventListener("click", (ev) => { ev.stopPropagation(); showLightbox(lbIndex - 1); });
  $("#lightbox-next").addEventListener("click", (ev) => { ev.stopPropagation(); showLightbox(lbIndex + 1); });
  lightbox.addEventListener("click", (ev) => { if (ev.target === lightbox) closeLightbox(); });

  // ギャラリー写真クリックで拡大（イベント委任）
  document.addEventListener("click", (ev) => {
    const img = ev.target.closest(".em-gallery img");
    if (!img) return;
    const imgs = $$(".em-gallery img");
    openLightbox(imgs.map((x) => x.getAttribute("src")), imgs.indexOf(img), img);
  });

  // キーボード操作: Escは「ライトボックス → モーダル」の順に閉じる / ←→で写真送り
  addEventListener("keydown", (ev) => {
    // 開いている面の中だけでTab移動させる
    const layer = lightbox.classList.contains("open") ? lightbox
      : modal.classList.contains("open") ? modalPanel : null;
    if (layer && ev.key === "Tab") {
      const items = $$('a[href], button, [tabindex="0"]', layer).filter((el) => el.offsetParent !== null || el.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if (!layer.contains(document.activeElement)) { ev.preventDefault(); first.focus(); }
      else if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      return;
    }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches && ev.target.matches(".em-gallery img")) {
      ev.preventDefault();
      ev.target.click();
      return;
    }
    if (lightbox.classList.contains("open")) {
      if (ev.key === "Escape") closeLightbox();
      if (ev.key === "ArrowLeft") showLightbox(lbIndex - 1);
      if (ev.key === "ArrowRight") showLightbox(lbIndex + 1);
      return;
    }
    if (ev.key === "Escape") {
      requestCloseModal();
      if ($("#nav-links").classList.contains("open")) {
        setMenu(false);
        $("#nav-burger").focus();
      }
    }
  });

  let eventMode = "";
  const renderEvents = (mode) => {
    if (mode === eventMode) return;
    eventMode = mode;
    $$("#event-tabs button").forEach((x) => x.classList.toggle("on", x.dataset.mode === mode));
    const list = mode === "upcoming" ? upcoming : past;
    $("#event-list").innerHTML =
      list.map((e) => eventCard(e, mode === "past")).join("") ||
      `<p class="empty">${mode === "upcoming" ? ui("events-soon") : ui("events-none-past")}</p>`;
    observeReveals();
  };
  $$("#event-tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      history.replaceState(null, "", b.dataset.mode === "past" ? "#events/past" : "#events");
      renderEvents(b.dataset.mode);
    })
  );
  renderEvents("upcoming");

  // HOME: 直近イベント1件
  $("#home-event").innerHTML = upcoming.length
    ? eventCard(upcoming[0], false)
    : `<p class="empty">${ui("events-soon")}</p>`;

  /* ---------- ニュース描画 ---------- */
  const newsItem = (n) => {
    const id = newsIds.get(n);
    const hasArticle = n.article && n.article.length;
    const thumb = `
      <div class="news-thumb${hasArticle ? " news-thumb--clickable" : ""}"${hasArticle ? ` data-news="${id}"` : ""}>
        ${n.image
          ? `<img src="${esc(n.image)}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.classList.add('news-thumb__ph');this.src='assets/images/logo-white-nav.png';">`
          : `<img class="news-thumb__ph" src="assets/images/logo-white-nav.png" alt="" aria-hidden="true" loading="lazy">`}
      </div>`;
    return `
    <article class="news-item reveal">
      <span class="news-date">${fmtDate(n.date)}</span>
      <span class="news-cat">${esc(typeLabel(n.category))}</span>
      ${thumb}
      <div class="news-main">
        <h3 class="news-title">${esc(t(n, "title"))}</h3>
        ${t(n, "body") ? `<p class="news-body">${esc(t(n, "body"))}</p>` : ""}
        ${hasArticle
          ? `<a class="news-link" href="#news/${id}" data-news="${id}">${ui("read-more")}</a>`
          : n.link ? `<a class="news-link" href="${esc(n.link)}" target="_blank" rel="noopener">${ui("read-more")}</a>` : ""}
      </div>
    </article>`;
  };

  $("#news-list").innerHTML = NEWS.map(newsItem).join("") || `<p class="empty">${ui("news-none")}</p>`;
  $("#home-news").innerHTML = NEWS.slice(0, 3).map(newsItem).join("") || `<p class="empty">${ui("news-none")}</p>`;

  /* ---------- ニュース記事モーダル（旧サイトの記事本文） ---------- */
  const openNewsModal = (n, trigger) => {
    $("#event-modal-body").innerHTML = `
      <p class="event-date-big">${fmtDate(n.date)} — ${esc(typeLabel(n.category))}</p>
      <h2 class="em-title" id="em-title">${esc(t(n, "title"))}</h2>
      ${n.image ? `<figure class="em-cover"><img src="${esc(n.image)}" alt="${esc(t(n, "title"))}" loading="lazy"></figure>` : ""}
      ${newsArticle(n).map((p) =>
        /^【.+】/.test(p)
          ? `<h3 class="em-h">${esc(p)}</h3>`
          : `<p class="em-text">${esc(p).replace(/\n/g, "<br>")}</p>`
      ).join("")}
      ${(n.gallery && n.gallery.length) ? `<div class="em-gallery">${n.gallery.map((g) => `<img src="${esc(g)}" alt="${esc(t(n, "title"))} photo" loading="lazy" role="button" tabindex="0">`).join("")}</div>` : ""}
      ${(n.articleLinks && n.articleLinks.length) ? `<div class="release-links em-links">${n.articleLinks.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>` : ""}
      ${(n.artistCards && n.artistCards.length) ? `<div class="em-artists">${n.artistCards.map((a) => `
        <div class="em-artist">
          <img class="em-artist__logo" src="${esc(a.logo)}" alt="${esc(a.name)} logo" loading="lazy">
          <span class="em-artist__name">${esc(a.name)}</span>
          ${t(a, "bio") ? `<p class="em-artist__bio">${esc(t(a, "bio")).replace(/\n/g, "<br>")}</p>` : ""}
          <div class="release-links em-artist__links">${(a.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>
        </div>`).join("")}</div>` : ""}
    `;
    prepareModalOpen(trigger);
  };

  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-news]");
    // 新しいタブで開く操作（⌘/Ctrl/Shift+クリック）はブラウザに任せる
    if (!btn || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    openItem("news", btn.dataset.news, btn);
  });

  /* ---------- About描画 ---------- */
  $("#about-text").innerHTML = (t(ABOUT, "paragraphs") || []).map((p) => `<p>${esc(p)}</p>`).join("");
  $("#about-pillars").innerHTML = ABOUT.pillars
    .map((p) => `<div class="pillar reveal"><h3>${esc(t(p, "title"))}</h3><p>${esc(t(p, "text"))}</p></div>`)
    .join("");

  // ABOUTページの背景画像（data.jsのbackgroundImageで指定）
  if (ABOUT.backgroundImage) {
    $("#page-about").style.background =
      `linear-gradient(rgba(9,9,11,.86), rgba(9,9,11,.96)), url("${ABOUT.backgroundImage}") center top / cover no-repeat`;
  }

  /* ---------- Artists描画 ---------- */
  // SNSキー → 表示ラベル
  const SOCIAL_LABELS = {
    instagram: "Instagram", x: "X", soundcloud: "SoundCloud",
    spotify: "Spotify", bandcamp: "Bandcamp", youtube: "YouTube",
    linktree: "Links", website: "Website"
  };

  const artistSocials = (socials) =>
    Object.entries(socials || {})
      .filter(([k, url]) => url && SOCIAL_LABELS[k])
      .map(([k, url]) =>
        `<a href="${esc(url)}" target="_blank" rel="noopener">${SOCIAL_LABELS[k]}</a>`
      )
      .join("");

  // 写真が無い場合のフォールバック: 名前の頭文字＋名前から決まる色のアバター
  const artistAvatar = (a, cls) => {
    if (a.photo) {
      const pos = a.photoPos ? ` style="object-position:${esc(a.photoPos)}"` : "";
      return `<div class="${cls} has-photo"><img src="${esc(a.photo)}" alt="${esc(a.name)}" loading="lazy"${pos}></div>`;
    }
    const letters = (a.name.match(/[A-Za-z0-9]/g) || [a.name[0] || "?"]).slice(0, 2).join("").toUpperCase();
    return `<div class="${cls} is-initials"><span>${esc(letters)}</span></div>`;
  };

  // ロスターの参加数ラベルを英語表示に変換（"10作品" → "10 releases" など）
  const rosterNote = (note) => {
    if (LANG !== "en" || !note) return note;
    return note
      .replace("Owner / 全コンピ", "Owner / all comps")
      .replace(/(\d+)作品/, "$1 releases")
      .replace("（旧", " (formerly ")
      .replace("旧", "ex-")
      .replace("）", ")");
  };

  if (typeof ARTISTS !== "undefined" && ARTISTS) {
    // Owner
    const o = ARTISTS.owner;
    if (o) {
      $("#artist-owner").innerHTML = `
        ${artistAvatar(o, "owner-photo")}
        <div class="owner-info reveal">
          <h3 class="owner-name">${esc(o.name)}</h3>
          ${t(o, "location") ? `<p class="artist-meta">${esc(t(o, "location"))}${t(o, "works") ? ` &nbsp;/&nbsp; ${esc(t(o, "works"))}` : ""}</p>` : ""}
          ${t(o, "bio") ? `<p class="owner-bio">${esc(t(o, "bio"))}</p>` : ""}
          <div class="artist-socials">${artistSocials(o.socials)}</div>
        </div>`;
    }

    // Featured
    const featuredCard = (a) => `
      <article class="artist-card reveal">
        ${artistAvatar(a, "artist-photo")}
        <div class="artist-card-body">
          <h3 class="artist-name">${esc(a.name)}</h3>
          <p class="artist-meta">${[t(a, "location"), t(a, "works")].filter(Boolean).map(esc).join(" / ")}</p>
          ${t(a, "bio") ? `<p class="artist-bio">${esc(t(a, "bio"))}</p>` : ""}
          <div class="artist-socials">${artistSocials(a.socials)}</div>
        </div>
      </article>`;
    $("#artist-featured").innerHTML =
      (ARTISTS.featured || []).map(featuredCard).join("") ||
      `<p class="empty">${ui("artists-soon")}</p>`;

    // Roster
    $("#artist-roster").innerHTML =
      (ARTISTS.roster || [])
        .map((a) => `<div class="roster-chip reveal"><span class="roster-name">${esc(a.name)}</span>${a.note ? `<span class="roster-note">${esc(rosterNote(a.note))}</span>` : ""}</div>`)
        .join("") || `<p class="empty">${ui("artists-soon")}</p>`;
  }

  /* ---------- ソーシャルリンク（ヒーロー/Contact/フッター） ---------- */
  const socialsHtml = linkBtns(SITE.socials);
  $("#contact-socials").innerHTML = socialsHtml;
  $("#footer-socials").innerHTML = socialsHtml;
  $("#footer-year").textContent = new Date().getFullYear();

  /* ---------- Contactフォーム ---------- */
  const form = $("#contact-form");
  const emailLink = $("#contact-email");
  emailLink.textContent = SITE.email;
  emailLink.href = `mailto:${SITE.email}`;

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const subjectMap = {
      demo: ui("subj-demo"),
      booking: ui("subj-booking"),
      license: ui("subj-license"),
      other: ui("subj-other"),
    };
    const cat = fd.get("category");
    const subject = `[WDY] ${subjectMap[cat] || ui("subj-other")} — ${fd.get("name")}`;
    const bodyText = `${ui("mail-name")}: ${fd.get("name")}\n${ui("mail-email")}: ${fd.get("email")}\n${ui("mail-type")}: ${subjectMap[cat]}\n\n${fd.get("message")}`;

    if (SITE.formEndpoint) {
      // Formspree等のエンドポイントが設定されている場合はPOST送信
      fetch(SITE.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      })
        .then((r) => {
          $("#form-status").textContent = r.ok ? ui("sent-ok") : ui("sent-fail");
          if (r.ok) form.reset();
        })
        .catch(() => {
          $("#form-status").textContent = ui("sent-fail-mail");
        });
    } else {
      // エンドポイント未設定時はメーラーを起動し、開かなかった人向けの送り方も表示する
      const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      $("#mail-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      mailText = `${subject}\n\n${bodyText}`;
      $("#form-status").textContent = ui("mail-help");
      $("#mail-help").hidden = false;
      window.location.href = `mailto:${SITE.email}?${query}`;
    }
  });

  let mailText = "";
  $("#mail-address").textContent = SITE.email;
  if (!SITE.formEndpoint) $("#contact-form [type=submit]").textContent = ui("form-compose");

  const copyText = (text) => {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      ok ? resolve() : reject();
    });
  };
  const bindCopy = (sel, getText) => {
    const btn = $(sel);
    btn.addEventListener("click", () => {
      const say = (key) => { $("#copy-status").textContent = ui(key); };
      copyText(getText()).then(() => say("copied"), () => say("copy-fail"));
    });
  };
  bindCopy("#mail-copy", () => mailText);
  bindCopy("#mail-copy-address", () => SITE.email);

  /* ---------- ハッシュルーティング（ページ切り替え） ---------- */
  const pages = ["home", "about", "artists", "releases", "events", "news", "contact"];

  const baseTitle = document.title;

  function route() {
    closeLightbox();
    const [name, sub = ""] = (location.hash || "#home").slice(1).split("/");
    const target = pages.includes(name) ? name : "home";
    const article = target === "news" && sub ? findById(newsIds, sub) : null;
    const report = target === "events" && sub ? findById(eventIds, sub) : null;
    const item = article || report;
    const wasOpen = modal.classList.contains("open");
    // 一覧やホームから開いた記事は、背後のページをそのまま残す
    const page = item && openedInPage && currentPage ? currentPage : target;
    const keepScroll = page === currentPage && (item || wasOpen);

    if (page === "releases") {
      const type = types.find((x) => typeSlug(x) === sub) || "ALL";
      renderReleases(type);
    }
    if (page === "events" && !(wasOpen && !item)) {
      renderEvents(sub === "past" || (report && past.includes(report)) ? "past" : "upcoming");
    }
    if (item) {
      if (article) openNewsModal(article, itemTrigger);
      else openEventModal(report, itemTrigger);
    } else {
      openedInPage = false;
      closeEventModal();
    }
    itemTrigger = null;
    document.title = item ? `${article ? t(article, "title") : report.name} | ${SITE.siteName}` : baseTitle;
    currentPage = page;
    $$(".page").forEach((p) => p.classList.toggle("active", p.id === `page-${page}`));
    if (page === "home" && !setCatalogActive) setCatalogActive = initCatalog();
    setCatalogActive?.(page === "home");
    $$(".nav-links a").forEach((a) =>
      a.classList.toggle("current", a.getAttribute("href") === `#${page}`)
    );
    setMenu(false);
    if (!keepScroll) window.scrollTo({ top: 0, behavior: "instant" });
    observeReveals();
  }

  window.addEventListener("hashchange", route);

  function setMenu(open) {
    $("#nav-links").classList.toggle("open", open);
    $("#nav-burger").setAttribute("aria-expanded", String(open));
  }
  $("#nav-burger").addEventListener("click", () => setMenu(!$("#nav-links").classList.contains("open")));
  document.addEventListener("click", (ev) => {
    if (!ev.target.closest(".nav")) setMenu(false);
  });

  /* ---------- スクロール出現アニメーション ---------- */
  function observeReveals() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((el) => el.classList.add("in"));
      return;
    }
    if (!io) {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("in");
              io.unobserve(en.target);
            }
          }),
        { threshold: 0.08 }
      );
    }
    $$(".reveal:not(.in)").forEach((el) => io.observe(el));
  }

  /* ---------- イントロローダー ---------- */
  const intro = $("#intro");
  if (sessionStorage.getItem("wdy-intro") || reducedMotion) {
    intro.style.display = "none";
  } else {
    sessionStorage.setItem("wdy-intro", "1");
    setTimeout(() => intro.classList.add("done"), 600);
  }

  /* ---------- スクロール進捗バー ---------- */
  const progress = $("#progress");
  const nav = $(".nav");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = max > 0 ? `${(scrollY / max) * 100}%` : "0";
    nav.classList.toggle("scrolled", scrollY > 12);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  route();
})();
