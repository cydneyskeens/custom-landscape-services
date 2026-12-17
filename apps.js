// === Basic Interactions: Year, Mobile Menu, Gallery, Shop, Contact Form ===
document.addEventListener('DOMContentLoaded', () => {

    // --- Footer Year ---
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // --- Mobile Navigation Toggle ---
    const toggle = document.querySelector('.mobile-nav-toggle');
    const nav = document.querySelector('.nav');
    if (toggle && nav) {
        const closeMenu = () => {
            nav.classList.remove('is-open');
            toggle.textContent = '☰';
            toggle.setAttribute('aria-expanded', 'false');
        };

        toggle.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('is-open');
            toggle.textContent = isOpen ? '✕' : '☰';
            toggle.setAttribute('aria-expanded', String(isOpen));
        });

        // Close menu when a link is tapped (mobile)
        nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

        // Close menu with Escape, or if the window grows back to desktop width
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
        window.addEventListener('resize', () => { if (window.innerWidth > 900) closeMenu(); });
    }

    // --- Gallery Images (dynamic) ---
    const galleryContainer = document.getElementById('gallery-grid');
    if (galleryContainer) {
        const baseURL = "images/gallery/";

        // filename -> descriptive alt text (better for accessibility and SEO)
        const gallery = [
            ["campsite.jpeg", "Riverside campsite on the Spring River"],
            ["campsite3.jpeg", "Group campsite along the Spring River"],
            ["campsite4.jpeg", "Riverfront camping spot with Ozarks backdrop"],
            ["campsiteUSA.jpeg", "Campsite with American flag by the river"],
            ["cydtractor.jpeg", "Tractor at work on a landscaping project"],
            ["equipment.jpeg", "Landscaping equipment hauled on a trailer"],
            ["fencesunset.jpeg", "Fence line at sunset"],
            ["fencetractor.jpeg", "Tractor working along a fence line"],
            ["mulch.jpeg", "Fresh mulch landscaping"],
            ["nursery.jpeg", "Native tree nursery"],
            ["orchard.jpeg", "Small fruit orchard"],
            ["solar.jpeg", "Solar panel arrays on the property"],
            ["snow.png", "Tiny home in the snow"],
            ["tractor2.jpeg", "Tractor and implements"],
            ["treedamage.jpeg", "Tree trunk with storm damage"],
            ["treeplanting.jpeg", "Auger digging a hole for tree planting"],
            ["treerow.jpeg", "Native seedlings planted in rows"],
            ["treerow2.jpeg", "Young pine seedling in native grassland"],
            ["treetransplant.jpeg", "Tree transplanting with a tree spade"],
            ["treetransplant1.jpeg", "Tree transplant in progress"],
            ["treetransplant2.jpeg", "Transplanted tree with tractor in the field"],
            ["vermeer.jpeg", "Vermeer compact tree spade"]
        ];

        gallery.forEach(([filename, alt]) => {
            const wrapper = document.createElement("div");
            wrapper.classList.add("gallery-item-wrap");

            const img = document.createElement("img");
            img.src = baseURL + filename;
            img.alt = alt;
            img.loading = "lazy"; // defer offscreen images for faster load
            img.decoding = "async";
            img.classList.add("gallery-item");

            wrapper.appendChild(img);
            galleryContainer.appendChild(wrapper);
        });
    }

    // --- Shop: Steel Storm Shelter photo gallery + lightbox ---
    // Photos live in  images/stormimages/  and are named storm1 ... storm6.
    // If your files end in .jpeg or .png instead of .jpg, change fileExtension below.
    // (If a file isn't found, the other common extensions are tried automatically.)
    const shelterGrid = document.getElementById('shelter-grid');
    if (shelterGrid) {
        const folder = "images/stormimages/";
        const count = 6;
        const fileExtension = ".jpg";
        const extensions = [fileExtension, ".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG"]
            .filter((ext, idx, all) => all.indexOf(ext) === idx);

        for (let i = 1; i <= count; i++) {
            const wrapper = document.createElement("button");
            wrapper.type = "button";
            wrapper.className = "gallery-item-wrap shelter-thumb";
            wrapper.setAttribute("aria-label", "View storm shelter photo " + i + " larger");

            const img = document.createElement("img");
            img.alt = "Steel storm shelter, photo " + i + " of " + count;
            img.loading = "lazy";
            img.decoding = "async";
            img.classList.add("gallery-item");

            let tryIndex = 0;
            img.addEventListener("error", () => {
                tryIndex++;
                if (tryIndex < extensions.length) {
                    img.src = folder + "storm" + i + extensions[tryIndex];
                } else {
                    wrapper.remove();   // no file found: don't leave a broken tile
                }
            });
            img.src = folder + "storm" + i + extensions[0];

            wrapper.appendChild(img);
            shelterGrid.appendChild(wrapper);
            wrapper.addEventListener("click", () => openLightbox(wrapper));
        }

        // ----- Lightbox -----
        const lightbox = document.createElement("div");
        lightbox.className = "lightbox";
        lightbox.setAttribute("role", "dialog");
        lightbox.setAttribute("aria-modal", "true");
        lightbox.setAttribute("aria-label", "Storm shelter photo viewer");
        lightbox.hidden = true;
        lightbox.innerHTML =
            '<button type="button" class="lightbox-btn lightbox-close" aria-label="Close">&times;</button>' +
            '<button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous photo">&#8249;</button>' +
            '<img class="lightbox-img" alt="">' +
            '<button type="button" class="lightbox-btn lightbox-next" aria-label="Next photo">&#8250;</button>' +
            '<p class="lightbox-count"></p>';
        document.body.appendChild(lightbox);

        const lbImg = lightbox.querySelector(".lightbox-img");
        const lbCount = lightbox.querySelector(".lightbox-count");
        let current = 0;

        const thumbs = () => Array.from(shelterGrid.querySelectorAll(".shelter-thumb"));

        function show(index) {
            const list = thumbs();
            if (!list.length) return;
            current = (index + list.length) % list.length;
            const src = list[current].querySelector("img");
            lbImg.src = src.currentSrc || src.src;
            lbImg.alt = src.alt;
            lbCount.textContent = (current + 1) + " / " + list.length;
        }
        function openLightbox(wrapper) {
            show(thumbs().indexOf(wrapper));
            lightbox.hidden = false;
            document.body.style.overflow = "hidden";
            lightbox.querySelector(".lightbox-close").focus();
        }
        function closeLightbox() {
            lightbox.hidden = true;
            document.body.style.overflow = "";
        }

        lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
        lightbox.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
        lightbox.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
        lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
        document.addEventListener("keydown", (e) => {
            if (lightbox.hidden) return;
            if (e.key === "Escape") closeLightbox();
            if (e.key === "ArrowLeft") show(current - 1);
            if (e.key === "ArrowRight") show(current + 1);
        });

        // Swipe left/right on touch devices
        let touchX = null;
        lightbox.addEventListener("touchstart", (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
        lightbox.addEventListener("touchend", (e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 50) show(dx < 0 ? current + 1 : current - 1);
            touchX = null;
        });
    }

    // --- Contact Form Submission via Formspree ---
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');

    if (form && feedback) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            feedback.textContent = 'Sending…';
            feedback.style.color = 'green';

            const formData = new FormData(form);

            fetch(form.action, {
                method: form.method,
                body: formData,
                headers: { 'Accept': 'application/json' }
            }).then(response => {
                if (response.ok) {
                    feedback.textContent = 'Thanks! Message sent successfully.';
                    feedback.style.color = 'green';
                    form.reset();
                } else {
                    feedback.textContent = 'Oops! Something went wrong. Please try again.';
                    feedback.style.color = 'red';
                }
            }).catch(() => {
                feedback.textContent = 'Oops! Something went wrong. Please try again.';
                feedback.style.color = 'red';
            });
        });
    }

});