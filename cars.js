// يرسم بطاقات السيارات من القائمة في cars-data.js
(() => {
    const grid = document.getElementById("grid");
    const filters = document.getElementById("filters");
    const empty = document.getElementById("empty");
    let current = "all";

    // يطلع رقم الفيديو من أي شكل رابط يوتيوب (عادي، shorts، youtu.be)
    function youtubeId(url) {
        try {
            const u = new URL(url);
            let id = "";
            if (u.hostname === "youtu.be") id = u.pathname.slice(1);
            else if (u.hostname.endsWith("youtube.com")) {
                id = u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop();
            }
            return /^[\w-]{11}$/.test(id) ? id : null;
        } catch { return null; }
    }

    // نقبل روابط http/https فقط
    function safeUrl(url) {
        try { return ["http:", "https:"].includes(new URL(url).protocol) ? url : null; }
        catch { return null; }
    }

    function el(tag, className, text) {
        const e = document.createElement(tag);
        if (className) e.className = className;
        if (text) e.textContent = text;
        return e;
    }

    function card(item) {
        const c = el("article", "card");
        const media = el("div", "media");

        if (item.type === "youtube") {
            const id = youtubeId(item.url);
            if (!id) return null;
            const btn = el("button", "play");
            btn.type = "button";
            btn.setAttribute("aria-label", "تشغيل: " + item.title);
            const img = el("img");
            img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
            img.alt = item.title;
            img.loading = "lazy";
            btn.append(img, el("span", "play-icon", "▶"));
            // نحمّل الفيديو عند الضغط فقط، عشان الصفحة تبقى سريعة
            btn.addEventListener("click", () => {
                const f = el("iframe");
                f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
                f.title = item.title;
                f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
                f.allowFullscreen = true;
                media.replaceChildren(f);
            });
            media.append(btn);
        } else if (item.type === "link") {
            const href = safeUrl(item.url);
            if (!href) return null;
            const a = el("a", "play");
            a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
            if (item.thumb) {
                const img = el("img"); img.src = item.thumb; img.alt = item.title; img.loading = "lazy";
                a.append(img);
            }
            a.append(el("span", "play-icon", "↗"));
            media.append(a);
        } else if (item.type === "image") {
            const img = el("img"); img.src = item.src; img.alt = item.title; img.loading = "lazy";
            media.append(img);
        } else {
            return null;
        }

        const body = el("div", "body");
        body.append(el("h2", "", item.title));
        const meta = [item.brand, item.date].filter(Boolean).join(" • ");
        if (meta) body.append(el("small", "", meta));
        c.append(media, body);
        return c;
    }

    function render() {
        const list = CARS
            .filter(i => current === "all" || i.brand === current)
            .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
        const cards = list.map(card).filter(Boolean);
        grid.replaceChildren(...cards);
        empty.hidden = cards.length > 0;
    }

    function buildFilters() {
        const brands = [...new Set(CARS.map(i => i.brand).filter(Boolean))];
        if (brands.length < 2) return; // ما نحتاج فلتر لو ماركة وحدة
        ["all", ...brands].forEach(b => {
            const btn = el("button", "chip" + (b === current ? " active" : ""), b === "all" ? "الكل" : b);
            btn.type = "button";
            btn.addEventListener("click", () => {
                current = b;
                filters.querySelectorAll(".chip").forEach(x => x.classList.toggle("active", x === btn));
                render();
            });
            filters.append(btn);
        });
    }

    buildFilters();
    render();
})();
