(function () {
  const targetDate = new Date("2025-10-18T15:30:00+02:00").getTime();
  const daysEl = document.getElementById("timer-days");
  const hoursEl = document.getElementById("timer-hours");
  const minutesEl = document.getElementById("timer-minutes");
  const secondsEl = document.getElementById("timer-seconds");
  const grid = document.getElementById("countdown-grid");
  const complete = document.getElementById("countdown-complete");

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function updateCountdown() {
    const distance = targetDate - Date.now();
    if (distance < 0) {
      grid.classList.add("hidden");
      complete.classList.remove("hidden");
      return;
    }
    daysEl.textContent = pad(Math.floor(distance / 86400000));
    hoursEl.textContent = pad(Math.floor((distance % 86400000) / 3600000));
    minutesEl.textContent = pad(Math.floor((distance % 3600000) / 60000));
    secondsEl.textContent = pad(Math.floor((distance % 60000) / 1000));
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();

(function () {
  const menuToggle = document.getElementById("menu-toggle");
  const menuIcon = document.getElementById("menu-icon");
  const mobileNav = document.getElementById("mobile-nav");

  function closeMenu() {
    mobileNav.classList.add("hidden");
    menuToggle.setAttribute("aria-expanded", "false");
    menuIcon.textContent = "menu";
  }

  menuToggle.addEventListener("click", function () {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    if (open) {
      closeMenu();
      return;
    }
    mobileNav.classList.remove("hidden");
    menuToggle.setAttribute("aria-expanded", "true");
    menuIcon.textContent = "close";
  });

  mobileNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });
})();

(function () {
  const sections = ["our-story", "schedule", "memories-gallery", "bridal-party", "venue-travel", "rsvp"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  const links = Array.from(document.querySelectorAll(".nav-link"));

  function setActive(id) {
    links.forEach(function (link) {
      const active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("text-primary", active);
      link.classList.toggle("font-semibold", active);
      link.classList.toggle("text-on-surface-variant", !active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      const visible = entries
        .filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4] });
    sections.forEach(function (section) { observer.observe(section); });
  }
})();

(function () {
  let playing = false;
  let muted = false;
  let volume = 75;
  let chimes = false;

  const playBtn = document.getElementById("audio-play-toggle");
  const playIcon = document.getElementById("play-icon");
  const miniPlay = document.getElementById("mini-play");
  const miniPlayIcon = document.getElementById("mini-play-icon");
  const vinyl = document.getElementById("vinyl-disc");
  const waveBars = document.querySelectorAll(".wave-bar");
  const muteToggle = document.getElementById("mute-toggle");
  const miniMute = document.getElementById("mini-mute");
  const volumeIcon = document.getElementById("volume-icon");
  const miniVolumeIcon = document.getElementById("mini-volume-icon");
  const volumeTrack = document.getElementById("volume-track");
  const volumeFill = document.getElementById("volume-fill");
  const chimesBtn = document.getElementById("chimes-toggle");
  const chimesLabel = document.getElementById("chimes-label");
  const status = document.getElementById("player-status");
  const audio = document.getElementById("wedding-audio");

  function paintVolume() {
    const shown = muted ? 0 : volume;
    audio.volume = volume / 100;
    audio.muted = muted;
    volumeFill.style.width = shown + "%";
    volumeTrack.setAttribute("aria-valuenow", String(Math.round(shown)));
    const icon = shown === 0 ? "volume_off" : "volume_up";
    volumeIcon.textContent = icon;
    miniVolumeIcon.textContent = icon;
    muteToggle.setAttribute("aria-label", shown === 0 ? "Unmute" : "Mute");
    miniMute.setAttribute("aria-label", shown === 0 ? "Unmute" : "Mute");
  }

  function setPlaying(next) {
    playing = next;
    playIcon.textContent = playing ? "pause" : "play_arrow";
    miniPlayIcon.textContent = playing ? "pause" : "play_arrow";
    playBtn.setAttribute("aria-pressed", String(playing));
    playBtn.setAttribute("aria-label", playing ? "Pause soundtrack" : "Play soundtrack");
    miniPlay.setAttribute("aria-label", playing ? "Pause soundtrack" : "Play soundtrack");
    vinyl.classList.toggle("is-spinning", playing);
    waveBars.forEach(function (bar) {
      bar.classList.toggle("is-playing", playing);
    });
    status.textContent = playing ? "Soundtrack playing." : "Soundtrack paused.";
  }

  function togglePlayback() {
    if (!audio.paused) {
      audio.pause();
      return;
    }

    audio.play().catch(function () {
      status.textContent = "Unable to play the soundtrack. Please try again.";
    });
  }

  audio.addEventListener("play", function () { setPlaying(true); });
  audio.addEventListener("pause", function () { setPlaying(false); });
  audio.addEventListener("ended", function () { setPlaying(false); });
  audio.addEventListener("error", function () {
    setPlaying(false);
    status.textContent = "The soundtrack could not be loaded. Please try again later.";
  });

  playBtn.addEventListener("click", togglePlayback);
  miniPlay.addEventListener("click", togglePlayback);

  const miniPlayer = document.getElementById("mini-player");
  const soundtrack = document.querySelector('[aria-label="Wedding soundtrack"]');
  const hero = document.querySelector("main section");
  const covered = new Set();

  function paintMiniPlayer() {
    const show = covered.size === 0;
    miniPlayer.classList.toggle("opacity-0", !show);
    miniPlayer.classList.toggle("pointer-events-none", !show);
    miniPlayer.classList.toggle("translate-y-6", !show);
  }

  if ("IntersectionObserver" in window && soundtrack && hero) {
    const watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) covered.add(entry.target);
        else covered.delete(entry.target);
      });
      paintMiniPlayer();
    }, { threshold: 0.15 });
    watcher.observe(hero);
    watcher.observe(soundtrack);
  } else {
    covered.clear();
    paintMiniPlayer();
  }

  function toggleMute() {
    if (muted && volume === 0) volume = 75;
    muted = !muted;
    paintVolume();
    status.textContent = muted ? "Sound muted." : "Sound restored.";
  }

  muteToggle.addEventListener("click", toggleMute);
  miniMute.addEventListener("click", toggleMute);

  function setVolumeFromClientX(clientX) {
    const rect = volumeTrack.getBoundingClientRect();
    volume = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    muted = volume === 0;
    paintVolume();
  }

  volumeTrack.addEventListener("click", function (event) {
    setVolumeFromClientX(event.clientX);
  });

  volumeTrack.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      volume = Math.min(100, volume + 5);
      muted = false;
      paintVolume();
      event.preventDefault();
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      volume = Math.max(0, volume - 5);
      muted = volume === 0;
      paintVolume();
      event.preventDefault();
    }
  });

  chimesBtn.addEventListener("click", function () {
    chimes = !chimes;
    chimesBtn.setAttribute("aria-pressed", String(chimes));
    chimesBtn.classList.toggle("bg-primary-container", chimes);
    chimesBtn.classList.toggle("text-on-primary-container", chimes);
    chimesLabel.textContent = chimes ? "Chimes On" : "Chimes Blend";
    status.textContent = chimes
      ? "Soft garden chimes and acoustic piano ambience engaged."
      : "Chimes blend turned off.";
  });

  paintVolume();
})();

(function () {
  const buttons = document.querySelectorAll(".gallery-filter-btn");
  const items = document.querySelectorAll(".gallery-item");

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (other) {
        const selected = other === btn;
        other.classList.toggle("bg-primary", selected);
        other.classList.toggle("text-on-primary", selected);
        other.classList.toggle("bg-surface-container-low", !selected);
        other.classList.toggle("text-on-surface", !selected);
        other.setAttribute("aria-pressed", String(selected));
      });

      const filter = btn.getAttribute("data-filter");
      items.forEach(function (item) {
        const show = filter === "all" || item.getAttribute("data-category") === filter;
        item.classList.toggle("hidden", !show);
      });
    });
  });
})();

(function () {
  const button = document.getElementById("copy-hashtag");
  const icon = document.getElementById("copy-icon");
  const hashtag = document.getElementById("hashtag").textContent.trim();

  button.addEventListener("click", function () {
    function markCopied() {
      icon.textContent = "check";
      window.setTimeout(function () { icon.textContent = "content_copy"; }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(hashtag).then(markCopied).catch(function () {});
      return;
    }
    markCopied();
  });
})();

(function () {
  const form = document.getElementById("wedding-rsvp-form");
  const attendingBlocks = document.querySelectorAll("#attending-fields, .attending-only");
  const danceSong = document.getElementById("dance-song");
  const submitBtn = document.getElementById("rsvp-submit-btn");
  const note = document.getElementById("rsvp-status-note");

  function attendance() {
    const selected = form.querySelector('input[name="attendance"]:checked');
    return selected ? selected.value : "accept";
  }

  function syncAttendance() {
    const accepting = attendance() === "accept";
    attendingBlocks.forEach(function (block) {
      block.classList.toggle("hidden", !accepting);
    });
    danceSong.required = accepting;
  }

  form.querySelectorAll('input[name="attendance"]').forEach(function (input) {
    input.addEventListener("change", syncAttendance);
  });

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const guestName = document.getElementById("guest-name").value.trim();
    const payload = {
      attendance: attendance(),
      name: guestName,
      email: document.getElementById("guest-email").value.trim(),
      plusOne: document.getElementById("plus-one-name").value.trim(),
      dietary: document.getElementById("dietary-preference").value,
      song: danceSong.value.trim(),
      message: document.getElementById("personal-message").value.trim(),
      submittedAt: new Date().toISOString()
    };

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">progress_activity</span><span>Recording Reservation...</span>';

    window.setTimeout(function () {
      try {
        const existing = JSON.parse(window.localStorage.getItem("ej-rsvps") || "[]");
        existing.push(payload);
        window.localStorage.setItem("ej-rsvps", JSON.stringify(existing));
      } catch (error) {
        /* Private browsing can block storage; the on-page confirmation still stands. */
      }

      const accepting = payload.attendance === "accept";
      submitBtn.innerHTML = accepting
        ? '<span class="material-symbols-outlined text-[18px]">check_circle</span><span>Seat Reserved</span>'
        : '<span class="material-symbols-outlined text-[18px]">favorite</span><span>Reply Received</span>';
      submitBtn.classList.remove("bg-primary");
      submitBtn.classList.add(accepting ? "bg-tertiary" : "bg-secondary");
      note.classList.remove("hidden");
      note.innerHTML = accepting
        ? "Gratitude, <strong>" + escapeHtml(guestName || "Cherished Guest") + "</strong>! Your response is archived for Lake Como."
        : "Gratitude, <strong>" + escapeHtml(guestName || "Cherished Guest") + "</strong>. We will miss you, and we carry your blessing with us.";
    }, 700);
  });
})();
