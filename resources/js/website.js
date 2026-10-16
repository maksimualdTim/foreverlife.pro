const regionStorageKey = 'shop-region';
const regionSelectors = [...document.querySelectorAll('[data-shop-region]')];
let accountRegion =
  document.querySelector('[data-account-region]')?.dataset.accountRegion ??
  null;
const applyRegion = (value) => {
  const region = accountRegion ?? (['uz', 'kk'].includes(value) ? value : 'uz');
  regionSelectors.forEach((selector) => {
    selector.value = region;
    selector.dispatchEvent(new Event('select:sync'));
  });
  document.querySelectorAll('[data-region-offer]').forEach((offer) => {
    offer.hidden = offer.dataset.regionOffer !== region;
  });
};
const loadRegion = () => {
  let region = 'uz';
  try {
    region = localStorage.getItem(regionStorageKey) || 'uz';
  } catch {
    /* Region selection also works without browser storage. */
  }
  applyRegion(region);
};
const setAccountRegion = (region) => {
  accountRegion = ['uz', 'kk'].includes(region) ? region : null;
  document.querySelectorAll('[data-shop-region-choice]').forEach((choice) => {
    choice.hidden = accountRegion !== null;
  });
  document.querySelectorAll('[data-shop-region-fixed]').forEach((fixed) => {
    fixed.hidden = accountRegion === null;
  });
  document.querySelectorAll('[data-shop-region-name]').forEach((name) => {
    name.textContent = accountRegion === 'kk' ? 'Qazaqstan' : 'Uzbekiston';
  });
  loadRegion();
};
regionSelectors.forEach((selector) => {
  selector.addEventListener('change', () => {
    if (accountRegion !== null) {
      applyRegion(accountRegion);
      return;
    }
    applyRegion(selector.value);
    try {
      localStorage.setItem(regionStorageKey, selector.value);
    } catch {
      /* Keep the active choice when persistence is unavailable. */
    }
  });
});
window.addEventListener('pageshow', loadRegion);
window.addEventListener('storage', (event) => {
  if (event.key === regionStorageKey) loadRegion();
});
setAccountRegion(accountRegion);

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

if (document.documentElement.classList.contains('reveal-enabled')) {
  const preparations = new WeakMap();
  const prepareReveal = (element) => {
    if (!preparations.has(element)) {
      const images = element.matches('img')
        ? [element]
        : [...element.querySelectorAll('img')];
      const preparation = Promise.allSettled(
        images.map((image) => {
          image.loading = 'eager';
          return image.decode();
        }),
      );
      preparations.set(element, preparation);
    }
    return preparations.get(element);
  };
  const entranceObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        entranceObserver.unobserve(target);
        prepareReveal(target).then(() => {
          if (!target.isConnected) return;
          target.classList.add('reveal-active');
          requestAnimationFrame(() => {
            target.classList.add('is-revealed');
          });
          const releaseLayer = () => target.classList.remove('reveal-active');
          target.addEventListener('transitionend', releaseLayer, {
            once: true,
          });
          window.setTimeout(releaseLayer, 1000);
        });
      });
    },
    { rootMargin: '0px 0px 64px 0px', threshold: 0 },
  );
  const prepareObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        prepareObserver.unobserve(target);
        prepareReveal(target);
      });
    },
    { rootMargin: '0px 0px 400px 0px', threshold: 0 },
  );
  document.querySelectorAll('[data-reveal]').forEach((element) => {
    prepareObserver.observe(element);
    entranceObserver.observe(element);
  });
  window.clearTimeout(window.websiteRevealFallback);
  motionPreference.addEventListener('change', () => {
    if (!motionPreference.matches) return;
    prepareObserver.disconnect();
    entranceObserver.disconnect();
    document.documentElement.classList.remove('reveal-enabled');
  });
}

document.querySelectorAll('[data-tilt]').forEach((element) => {
  let frame;
  element.addEventListener('pointermove', (event) => {
    if (!finePointer.matches || motionPreference.matches) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = element.getBoundingClientRect();
      element.style.setProperty(
        '--pointer-x',
        ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3),
      );
      element.style.setProperty(
        '--pointer-y',
        ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3),
      );
    });
  });
  element.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    element.style.removeProperty('--pointer-x');
    element.style.removeProperty('--pointer-y');
  });
});

document.querySelectorAll('[data-gallery]').forEach((gallery) => {
  const main = gallery.querySelector('[data-gallery-main]');
  const buttons = [...gallery.querySelectorAll('[data-image]')];
  let selected = 0;
  let request = 0;
  const show = async (index) => {
    const currentRequest = ++request;
    const next = (index + buttons.length) % buttons.length;
    const button = buttons[next];
    const preload = new Image();
    preload.srcset = button.dataset.srcset || '';
    preload.sizes = main.sizes;
    preload.src = button.dataset.image;
    try {
      await preload.decode();
    } catch {
      return;
    }
    if (currentRequest !== request) return;
    selected = next;
    main.srcset = button.dataset.srcset || '';
    main.src = button.dataset.image;
    main.alt = button.dataset.alt;
    buttons.forEach((item) =>
      item.setAttribute('aria-pressed', String(item === button)),
    );
    if (!motionPreference.matches)
      main.animate(
        [
          { opacity: 0.55, transform: 'scale(1.025)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 350, easing: 'ease-out' },
      );
  };
  buttons.forEach((button, index) =>
    button.addEventListener('click', () => show(index)),
  );
  gallery
    .querySelector('[data-gallery-prev]')
    ?.addEventListener('click', () => show(selected - 1));
  gallery
    .querySelector('[data-gallery-next]')
    ?.addEventListener('click', () => show(selected + 1));
  gallery.querySelector('[data-gallery-controls]')?.removeAttribute('hidden');
});

document.querySelectorAll('[data-product-tabs]').forEach((tabs) => {
  const list = tabs.querySelector('[data-tab-list]');
  const links = [...list.querySelectorAll('a')];
  const panels = [...tabs.querySelectorAll('[data-tab-panel]')];
  const container = tabs.querySelector('[data-tab-panels]');
  let heightReset;
  tabs.classList.add('is-enhanced');
  list.setAttribute('role', 'tablist');
  const wideTabs = window.matchMedia('(min-width: 1024px)');
  const orientTabs = () =>
    list.setAttribute(
      'aria-orientation',
      wideTabs.matches ? 'vertical' : 'horizontal',
    );
  orientTabs();
  wideTabs.addEventListener('change', orientTabs);
  links.forEach((link, index) => {
    link.setAttribute('role', 'tab');
    link.id = `product-tab-${index}`;
    link.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', link.id);
    panels[index].tabIndex = 0;
  });
  const activate = (index, animate = true) => {
    const oldHeight = container.getBoundingClientRect().height;
    clearTimeout(heightReset);
    links.forEach((link, current) => {
      link.setAttribute('aria-selected', String(current === index));
      link.tabIndex = current === index ? 0 : -1;
      panels[current].hidden = current !== index;
      panels[current].classList.toggle('is-active', current === index);
    });
    if (animate && !motionPreference.matches) {
      container.style.height = `${oldHeight}px`;
      const height = panels[index].getBoundingClientRect().height;
      requestAnimationFrame(() => {
        container.style.height = `${height}px`;
      });
      heightReset = setTimeout(() => {
        container.style.height = '';
      }, 300);
    } else container.style.height = '';
  };
  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      activate(index);
    });
    link.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === ' ') {
        event.preventDefault();
        activate(index);
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
        next = (index + 1) % links.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
        next = (index - 1 + links.length) % links.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = links.length - 1;
      else return;
      event.preventDefault();
      links[next].focus();
      activate(next);
    });
  });
  const requested = panels.findIndex(
    (panel) => `#${panel.id}` === window.location.hash,
  );
  activate(requested >= 0 ? requested : 0, false);
});

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('[data-carousel-track]');
  const previous = carousel.querySelector('[data-carousel-prev]');
  const next = carousel.querySelector('[data-carousel-next]');
  carousel.querySelector('[data-carousel-controls]')?.removeAttribute('hidden');
  const move = (direction) => {
    const item = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (item.getBoundingClientRect().width + gap),
      behavior: motionPreference.matches ? 'instant' : 'smooth',
    });
  };
  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));
  track.addEventListener('keydown', (event) => {
    if (
      event.target !== track ||
      !['ArrowLeft', 'ArrowRight'].includes(event.key)
    )
      return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  track.querySelectorAll('video').forEach((video) => {
    video.addEventListener('play', () => {
      document.querySelectorAll('video').forEach((other) => {
        if (other !== video) other.pause();
      });
    });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) target.pause();
        });
      },
      { root: track, threshold: 0.25 },
    );
    track.querySelectorAll('video').forEach((video) => observer.observe(video));
  }
});

const lightbox = document.querySelector('[data-media-lightbox]');
if (lightbox && typeof lightbox.showModal === 'function') {
  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('p');
  document.querySelectorAll('[data-lightbox]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      caption.textContent = image.alt;
      lightbox.showModal();
    });
  });
  lightbox
    .querySelector('button')
    .addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

const dialogs = document.querySelectorAll('.site-dialog');
const openDialog = (dialog) => {
  if (!dialog || typeof dialog.showModal !== 'function') return false;
  dialogs.forEach((other) => {
    if (other.open) other.close();
  });
  dialog.showModal();
  document.documentElement.classList.add('dialog-open');
  dialog.querySelector('[data-dialog-focus]')?.focus();
  return true;
};
document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
  trigger.addEventListener('click', (event) => {
    if (openDialog(document.getElementById(trigger.dataset.openDialog)))
      event.preventDefault();
  });
});
dialogs.forEach((dialog) => {
  dialog
    .querySelector('[data-close-dialog]')
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (![...dialogs].some((other) => other.open))
      document.documentElement.classList.remove('dialog-open');
  });
});

const header = document.querySelector('[data-session-url]');
if (header) {
  const profileLinks = [...document.querySelectorAll('[data-profile-link]')];
  const profileNames = [...document.querySelectorAll('[data-profile-name]')];
  const guestNames = profileNames.map((element) => element.textContent);
  const loginUrl = profileLinks[0].href;
  let sessionRequest;
  const favorites = new Set();
  const syncShoppingCount = (action, count) => {
    const label =
      action === 'cart'
        ? header.dataset.cartLabel
        : header.dataset.favoritesLabel;
    document
      .querySelectorAll(`[data-shopping-count="${action}"]`)
      .forEach((badge) => {
        badge.textContent = String(count);
        badge.hidden = count === 0;
        const link = badge.closest('[data-account-action]');
        link.setAttribute(
          'aria-label',
          count > 0 ? `${label}: ${count}` : label,
        );
      });
  };
  const favoriteActions = [...document.querySelectorAll('[data-favorite-key]')];
  const syncFavorites = () => {
    syncShoppingCount('favorites', favorites.size);
    favoriteActions.forEach((action) => {
      const selected = favorites.has(action.dataset.favoriteKey);
      action.classList.toggle('is-favorite', selected);
      action.setAttribute('aria-pressed', String(selected));
      const label = `${selected ? header.dataset.favoriteRemoveLabel : header.dataset.favoriteAddLabel} · ${action.dataset.productName ?? ''}`;
      action.setAttribute('aria-label', label);
      action.title = label;
    });
  };
  favoriteActions.forEach((action) =>
    action.addEventListener('keydown', (event) => {
      if (event.key === ' ') {
        event.preventDefault();
        action.click();
      }
    }),
  );
  const feedback = document.createElement('p');
  feedback.className = 'shopping-action-feedback';
  feedback.setAttribute('role', 'status');
  feedback.hidden = true;
  document.body.append(feedback);
  let feedbackTimer;
  const announce = (message) => {
    feedback.textContent = message;
    feedback.hidden = false;
    window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => {
      feedback.hidden = true;
    }, 4000);
  };
  const loadSession = () => {
    sessionRequest = fetch(header.dataset.sessionUrl, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((session) => {
        const authenticated = session?.authenticated === true;
        if (session !== null) {
          setAccountRegion(authenticated ? session.region : null);
          favorites.clear();
          (session.favorites ?? []).forEach((key) => favorites.add(key));
          syncFavorites();
          syncShoppingCount(
            'cart',
            authenticated ? (session.cart_count ?? 0) : 0,
          );
        }
        profileLinks.forEach((link) => {
          link.href = authenticated ? header.dataset.officeUrl : loginUrl;
        });
        profileNames.forEach((element, index) => {
          element.textContent =
            authenticated && session.name ? session.name : guestNames[index];
          element.title = element.textContent;
        });
        return session;
      });
    return sessionRequest;
  };
  loadSession();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) loadSession();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) loadSession();
  });
  profileLinks.forEach((link) =>
    link.addEventListener('click', async (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      const session = await sessionRequest;
      window.location.assign(
        session?.authenticated === true ? header.dataset.officeUrl : loginUrl,
      );
    }),
  );
  document.querySelectorAll('[data-account-action]').forEach((action) => {
    action.addEventListener('click', async (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      if (action.getAttribute('aria-busy') === 'true') return;
      const destination = action.href;
      if (!action.dataset.shoppingPayload) {
        window.location.assign(destination);
        return;
      }
      const session = await sessionRequest;
      if (session?.authenticated !== true) {
        window.location.assign(destination);
        return;
      }
      const cookie = document.cookie
        .split('; ')
        .find((item) => item.startsWith('XSRF-TOKEN='));
      const isFavorite = action.dataset.accountAction === 'favorites';
      const payload = JSON.parse(action.dataset.shoppingPayload);
      if (isFavorite)
        payload.favorite = !favorites.has(action.dataset.favoriteKey);
      action.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(
          action.dataset.accountAction === 'cart'
            ? header.dataset.storeCart
            : header.dataset.storeFavorites,
          {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
              'X-XSRF-TOKEN': cookie
                ? decodeURIComponent(cookie.slice(11))
                : '',
            },
            body: JSON.stringify(payload),
          },
        );
        if (response.redirected) {
          window.location.assign(response.url);
          return;
        }
        const result = await response.json();
        if (!response.ok) {
          announce(result.message ?? action.title);
          return;
        }
        if (isFavorite) {
          if (result.favorite) favorites.add(action.dataset.favoriteKey);
          else favorites.delete(action.dataset.favoriteKey);
          syncFavorites();
          if (document.querySelector('[data-storefront="favorites"]'))
            window.location.reload();
        } else window.location.assign(result.url ?? destination);
      } catch {
        window.location.assign(destination);
      } finally {
        action.removeAttribute('aria-busy');
      }
    });
  });
}

if ('IntersectionObserver' in window) {
  const activeCounters = new Map();
  const finishCounters = () => {
    activeCounters.forEach(({ frame, output, final }) => {
      cancelAnimationFrame(frame);
      output.textContent = final;
    });
    activeCounters.clear();
  };
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) finishCounters();
  });
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        counterObserver.unobserve(target);
        if (motionPreference.matches) return;
        const final = target.textContent;
        const total = Number(target.dataset.countUp);
        const suffix = final.endsWith('+') ? '+' : '';
        const output = document.createElement('span');
        output.setAttribute('aria-hidden', 'true');
        target.replaceChildren(output);
        const state = { frame: 0, output, final };
        activeCounters.set(target, state);
        const start = performance.now();
        const tick = (time) => {
          const progress = Math.min((time - start) / 1400, 1);
          const value = Math.round(total * (1 - Math.pow(1 - progress, 3)));
          output.textContent =
            String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + suffix;
          if (progress < 1) state.frame = requestAnimationFrame(tick);
          else {
            output.textContent = final;
            activeCounters.delete(target);
          }
        };
        state.frame = requestAnimationFrame(tick);
      });
    },
    { threshold: 0.6 },
  );
  document
    .querySelectorAll('[data-count-up]')
    .forEach((counter) => counterObserver.observe(counter));
  const spinObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) =>
      target.classList.toggle('motion-visible', isIntersecting),
    );
  });
  document
    .querySelectorAll('[data-spin]')
    .forEach((element) => spinObserver.observe(element));
}

document
  .querySelectorAll('[data-accordion]')
  .forEach((accordion, groupIndex) => {
    const items = [...accordion.querySelectorAll('details')].map(
      (detail, index) => {
        const summary = detail.querySelector('summary');
        const panel = detail.querySelector('.quality-panel');
        const item = document.createElement('div');
        const trigger = document.createElement('button');
        const expanded = detail.open;
        item.className = detail.className;
        trigger.type = 'button';
        trigger.className = 'quality-trigger';
        trigger.id = `accordion-${groupIndex}-trigger-${index}`;
        panel.id = `accordion-${groupIndex}-panel-${index}`;
        trigger.setAttribute('aria-controls', panel.id);
        panel.setAttribute('role', 'region');
        panel.setAttribute('aria-labelledby', trigger.id);
        trigger.append(...summary.childNodes);
        item.append(trigger, panel);
        detail.replaceWith(item);
        return { item, trigger, panel, expanded };
      },
    );
    const setExpanded = (entry, expanded) => {
      entry.expanded = expanded;
      entry.item.classList.toggle('is-open', expanded);
      entry.trigger.setAttribute('aria-expanded', String(expanded));
      entry.panel.setAttribute('aria-hidden', String(!expanded));
      entry.panel.inert = !expanded;
    };
    accordion.classList.add('accordion-enhanced');
    items.forEach((entry, index) => {
      setExpanded(
        entry,
        entry.expanded &&
          !items.slice(0, index).some((other) => other.expanded),
      );
      entry.trigger.addEventListener('click', () => {
        const shouldOpen = !entry.expanded;
        items.forEach((other) =>
          setExpanded(other, other === entry && shouldOpen),
        );
      });
      entry.trigger.addEventListener('keydown', (event) => {
        let next;
        if (event.key === 'ArrowDown') next = (index + 1) % items.length;
        else if (event.key === 'ArrowUp')
          next = (index - 1 + items.length) % items.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = items.length - 1;
        else return;
        event.preventDefault();
        items[next].trigger.focus();
      });
    });
  });

document.querySelectorAll('[data-select]').forEach((field) => {
  const native = field.querySelector('[data-native-select]');
  const ui = field.querySelector('[data-select-ui]');
  const trigger = field.querySelector('[data-select-trigger]');
  const label = field.querySelector('[data-select-value]');
  const list = field.querySelector('[data-select-options]');
  const options = [...field.querySelectorAll('[data-select-option]')];
  if (!options.length) return;
  let active = Math.max(
    0,
    options.findIndex((option) => option.dataset.selectOption === native.value),
  );
  let search = '';
  let searchReset;
  const markActive = (index) => {
    active = (index + options.length) % options.length;
    options.forEach((option, current) =>
      option.classList.toggle('is-active', current === active),
    );
    trigger.setAttribute('aria-activedescendant', options[active].id);
  };
  const close = () => {
    list.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
  };
  const sync = () => {
    const selected = Math.max(
      0,
      options.findIndex(
        (option) => option.dataset.selectOption === native.value,
      ),
    );
    label.textContent = native.options[native.selectedIndex].textContent;
    options.forEach((option, index) =>
      option.setAttribute('aria-selected', String(index === selected)),
    );
    active = selected;
  };
  const open = () => {
    sync();
    list.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    const bottomInset =
      document.querySelector('.mobile-bottom-nav')?.getBoundingClientRect()
        .height || 0;
    ui.classList.toggle(
      'select-above',
      trigger.getBoundingClientRect().bottom + list.offsetHeight + 8 >
        window.innerHeight - bottomInset,
    );
    markActive(active);
  };
  const choose = (index) => {
    native.value = options[index].dataset.selectOption;
    native.dispatchEvent(new Event('change', { bubbles: true }));
    sync();
    close();
  };
  native.hidden = true;
  native.tabIndex = -1;
  ui.hidden = false;
  field.querySelector('label').addEventListener('click', (event) => {
    event.preventDefault();
    trigger.focus();
  });
  native.addEventListener('change', sync);
  native.addEventListener('select:sync', sync);
  native.form?.addEventListener('reset', () => {
    queueMicrotask(sync);
    close();
  });
  window.addEventListener('pageshow', sync);
  trigger.addEventListener('click', () => {
    if (list.hidden) open();
    else close();
  });
  options.forEach((option, index) => {
    option.addEventListener('pointerdown', (event) => event.preventDefault());
    option.addEventListener('click', () => {
      choose(index);
      trigger.focus();
    });
  });
  document.addEventListener('pointerdown', (event) => {
    if (!field.contains(event.target)) close();
  });
  trigger.addEventListener('blur', close);
  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (list.hidden) open();
      else markActive(active + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      if (list.hidden) open();
      markActive(event.key === 'Home' ? 0 : options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (list.hidden) open();
      else choose(active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') close();
    else if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      clearTimeout(searchReset);
      search += event.key.toLocaleLowerCase(document.documentElement.lang);
      const match = options.findIndex((option) =>
        option.textContent
          .trim()
          .toLocaleLowerCase(document.documentElement.lang)
          .startsWith(search),
      );
      if (match >= 0) {
        if (list.hidden) choose(match);
        else markActive(match);
      }
      searchReset = setTimeout(() => {
        search = '';
      }, 700);
    }
  });
  sync();
});

for (const form of document.querySelectorAll('[data-quantity-control]')) {
  const quantity = form.querySelector('input[name="quantity"]');
  quantity.addEventListener('change', () => {
    if (quantity.checkValidity()) form.requestSubmit();
    else quantity.reportValidity();
  });
  for (const button of form.querySelectorAll('[data-quantity-delta]')) {
    button.addEventListener('click', () => {
      const input = form.querySelector('input[name="quantity"]');
      input.value = String(
        Math.max(
          1,
          Math.min(
            10000,
            Number(input.value) + Number(button.dataset.quantityDelta),
          ),
        ),
      );
      form.requestSubmit();
    });
  }
}
const variantSelector = document.querySelector('[data-variant-select]');
variantSelector?.addEventListener('change', () =>
  variantSelector.form.requestSubmit(),
);
const checkoutForm = document.querySelector('[data-checkout-form]');
if (checkoutForm) {
  const region = checkoutForm.querySelector('[data-region-select]');
  const district = checkoutForm.querySelector('[data-district-select]');
  const deliveryFields = checkoutForm.querySelector('[data-delivery-fields]');
  const updateDistricts = () => {
    for (const option of district.options) {
      const unavailable =
        !!option.value && option.dataset.region !== region.value;
      option.hidden = unavailable;
      option.disabled = unavailable;
    }
    if (district.selectedOptions[0]?.disabled) district.value = '';
  };
  const updateCheckout = () => {
    const delivery =
      checkoutForm.querySelector('[name="delivery_method"]:checked')?.value ===
      'delivery';
    deliveryFields.hidden = !delivery;
    for (const field of deliveryFields.querySelectorAll(
      'input,select,textarea',
    )) {
      field.disabled = !delivery;
      field.required = delivery;
    }
    const pv = checkoutForm.querySelector('[data-qualifying-pv]');
    pv.textContent =
      checkoutForm.querySelector('[name="wallet"]:checked')?.value ===
      'gift_balance'
        ? '0.00'
        : pv.dataset.nominal;
    updateDistricts();
  };
  checkoutForm.addEventListener('change', updateCheckout);
  checkoutForm.addEventListener('submit', () => {
    checkoutForm.querySelector('[data-place-order]').disabled = true;
  });
  updateCheckout();
}
