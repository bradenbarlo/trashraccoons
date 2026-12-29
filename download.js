// The buttons always point at the newest .apk under "Releases" on GitHub, so this page never needs changing for an update.
(async () => {
  const repo = "bradenbarlo/trashraccoons";
  const buttons = document.querySelectorAll("[data-download]"), lines = document.querySelectorAll("[data-status]");
  const say = text => lines.forEach(l => l.textContent = text);
  const point = url => buttons.forEach(b => b.href = url);
  const soon = () => {
    buttons.forEach(b => { b.textContent = "Download coming soon"; b.classList.add("waiting"); });
    say("The first version isn’t up yet. Check back soon.");
  };
  try {
    const answer = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
    if (answer.status === 404) return soon();
    if (!answer.ok) throw new Error(answer.status);
    const release = await answer.json();
    const apk = release.assets.find(a => a.name.toLowerCase().endsWith(".apk"));
    if (!apk) return soon();
    point(apk.browser_download_url);
    const day = new Date(release.published_at).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
    say(`${release.name || release.tag_name}, ${Math.round(apk.size / 1e6)} MB, from ${day}`);
  } catch {
    point(`https://github.com/${repo}/releases/latest`);
    say("Opens the download page on GitHub.");
  }
})();

// All downloads so far: GitHub counts them for every version, and this adds them up.
// Keep the old releases on GitHub: deleting one takes its downloads out of the total.
(async () => {
  const line = document.querySelector("[data-count]");
  try {
    let total = 0;
    for (let page = 1; ; page++) {
      const answer = await fetch(`https://api.github.com/repos/bradenbarlo/trashraccoons/releases?per_page=100&page=${page}`);
      if (!answer.ok) return;
      const releases = await answer.json();
      for (const release of releases)
        for (const file of release.assets)
          if (file.name.toLowerCase().endsWith(".apk")) total += file.download_count;
      if (releases.length < 100) break;
    }
    if (!total) return;
    line.querySelector("strong").textContent = total.toLocaleString("en");
    line.querySelector("span").textContent = total === 1 ? "download so far" : "downloads so far";
    line.hidden = false;
  } catch { /* no answer from GitHub: the counter stays hidden */ }
})();
