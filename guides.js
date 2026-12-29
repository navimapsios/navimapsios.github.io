(() => {
    const grid = document.querySelector(".platform-releases");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timing = { duration: 330, easing: "cubic-bezier(.22, 1, .36, 1)" };
    const entries = Array.from(grid.querySelectorAll(".app-guide")).map(guide => ({
        id: guide.id, guide, summary: guide.querySelector("summary"),
        body: guide.querySelector(".guide-content"), card: guide.closest(".release-card"),
        label: guide.id === "ios-guide" ? "iPhone · iOS" : "Android",
        version: document.getElementById(guide.id === "ios-guide" ? "releaseVersion" : "androidVersion")
    }));
    const panel = document.createElement("section");
    panel.id = "installation-guide-panel";
    panel.className = "guide-panel";
    panel.hidden = true;
    const heading = document.createElement("div");
    heading.className = "guide-panel-heading";
    const title = document.createElement("h2");
    title.id = "guide-panel-title";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Thu gọn";
    heading.append(title, close);
    panel.append(heading);
    panel.setAttribute("aria-labelledby", title.id);
    const region = document.createElement("div");
    region.className = "guide-region";
    region.hidden = true;
    region.append(panel);
    grid.after(region);

    const dock = document.createElement("nav");
    dock.className = "platform-dock";
    dock.setAttribute("aria-label", "Chọn hướng dẫn ứng dụng");
    dock.setAttribute("aria-hidden", "true");
    dock.inert = true;
    let active = null;
    let animation = null;
    let revision = 0;
    let scrollFrame = 0;
    const nestedMotions = new WeakMap();

    entries.forEach(entry => {
        entry.body.id = `${entry.id}-content`;
        entry.body.hidden = true;
        entry.body.setAttribute("role", "region");
        entry.summary.id = `${entry.id}-toggle`;
        entry.summary.setAttribute("aria-controls", entry.body.id);
        entry.summary.setAttribute("aria-expanded", "false");
        entry.body.setAttribute("aria-labelledby", entry.summary.id);
        panel.append(entry.body);
        entry.button = document.createElement("button");
        entry.button.type = "button";
        entry.button.dataset.guideTarget = entry.id;
        entry.button.setAttribute("aria-controls", entry.body.id);
        entry.button.setAttribute("aria-expanded", "false");
        const name = document.createElement("span");
        name.className = "dock-name";
        const label = document.createElement("strong");
        label.textContent = entry.label;
        entry.dockVersion = document.createElement("span");
        entry.dockVersion.className = "dock-version";
        name.append(label, entry.dockVersion);
        entry.button.append(name);
        entry.button.addEventListener("click", () => setGuide(active === entry.id ? null : entry.id, { fromDock: true }));
        dock.append(entry.button);
        new MutationObserver(() => { entry.dockVersion.textContent = entry.version.textContent; })
            .observe(entry.version, { childList: true, characterData: true, subtree: true });
        entry.dockVersion.textContent = entry.version.textContent;
    });
    document.body.append(dock);

    function updateDock() {
        scrollFrame = 0;
        const box = grid.getBoundingClientRect();
        const visible = box.bottom <= dock.offsetHeight + 24;
        dock.classList.toggle("is-visible", visible);
        dock.setAttribute("aria-hidden", String(!visible));
        dock.inert = !visible;
        if (visible && active) region.classList.add("is-docked-view");
        if (box.top >= 0) region.classList.remove("is-docked-view");
    }
    function scheduleDock() {
        if (!scrollFrame) scrollFrame = requestAnimationFrame(updateDock);
    }
    window.addEventListener("scroll", scheduleDock, { passive: true });
    window.addEventListener("resize", scheduleDock);

    function setGuide(id, { fromDock = false, animated = true } = {}) {
        const before = panel.hidden ? 0 : panel.getBoundingClientRect().height;
        const token = ++revision;
        if (animation) animation.cancel();
        animation = null;
        panel.style.overflow = "";
        active = id;
        const selected = entries.find(entry => entry.id === id);
        entries.forEach(entry => {
            const chosen = entry === selected;
            entry.guide.open = chosen;
            entry.summary.setAttribute("aria-expanded", String(chosen));
            entry.button.setAttribute("aria-expanded", String(chosen));
            entry.card.classList.toggle("is-selected", chosen);
            if (selected) entry.body.hidden = !chosen;
        });
        const finish = () => {
            if (revision !== token) return;
            animation = null;
            panel.style.overflow = "";
            panel.hidden = !active;
            region.hidden = !active;
            if (!active) entries.forEach(entry => { entry.body.hidden = true; });
            scheduleDock();
        };
        if (selected) {
            title.textContent = `Hướng dẫn ${selected.label}`;
            region.hidden = false;
            panel.hidden = false;
            if (fromDock) region.classList.add("is-docked-view");
        } else region.classList.remove("is-docked-view");
        const after = selected ? panel.getBoundingClientRect().height : 0;
        if (selected && fromDock) {
            const top = panel.getBoundingClientRect().top + window.scrollY - dock.offsetHeight - 24;
            window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
        }
        if (!animated || motion.matches || before === after || (selected && fromDock)) {
            finish();
            if (selected && animated && !motion.matches) {
                selected.body.getAnimations().forEach(item => item.cancel());
                selected.body.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], timing);
            }
            return;
        }
        panel.style.overflow = "hidden";
        animation = panel.animate([
            { height: `${before}px`, opacity: selected && before === 0 ? 0 : 1 },
            { height: `${after}px`, opacity: selected ? 1 : 0 }
        ], timing);
        animation.onfinish = finish;
    }
    close.addEventListener("click", () => setGuide(null));

    function toggleNested(details) {
        const previous = nestedMotions.get(details);
        const opening = previous ? !previous.opening : !details.open;
        const before = details.getBoundingClientRect().height;
        if (previous) previous.animation.cancel();
        details.open = opening;
        const after = details.getBoundingClientRect().height;
        if (motion.matches) { details.style.overflow = ""; nestedMotions.delete(details); return; }
        details.open = true;
        details.style.overflow = "hidden";
        const current = { opening, animation: details.animate([{ height: `${before}px` }, { height: `${after}px` }], timing) };
        nestedMotions.set(details, current);
        current.animation.onfinish = () => {
            if (nestedMotions.get(details) !== current) return;
            details.open = opening;
            details.style.overflow = "";
            nestedMotions.delete(details);
            scheduleDock();
        };
    }
    document.addEventListener("click", event => {
        const summary = event.target.closest("summary");
        if (!summary) return;
        const details = summary.parentElement;
        const entry = entries.find(item => item.guide === details);
        if (entry) {
            event.preventDefault();
            setGuide(active === entry.id ? null : entry.id);
        } else if (details.matches(".guide-section, .trouble-box")) {
            event.preventDefault();
            toggleNested(details);
        }
    });

    function revealTarget(hash) {
        let target;
        try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return; }
        if (!target) return;
        const entry = entries.find(item => item.body.contains(target) || item.guide === target);
        if (!entry) return;
        setGuide(entry.id, { animated: false });
        for (let node = target; node && node !== panel; node = node.parentElement) {
            if (node.tagName === "DETAILS") node.open = true;
        }
        scheduleDock();
    }
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", () => revealTarget(link.getAttribute("href")));
    });
    window.addEventListener("hashchange", () => revealTarget(window.location.hash));
    revealTarget(window.location.hash);
    updateDock();
})();
