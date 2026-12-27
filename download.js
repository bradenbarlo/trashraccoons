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
