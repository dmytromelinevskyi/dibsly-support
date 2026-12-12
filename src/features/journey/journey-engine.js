// dibslyapp.com landing 3.0's engine (main's v3/v3.js, 2026-10-28), moved onto the React site (owner, 2026-10-29:
// «просто взять со самого dibslyapp все анимации»). The hero and the steps as there: smooth scrolling, titles that rise
// in word by word, reveals, the hero's phone that stays and plays each step's scene — the journey() below is main's,
// unchanged but for the language, which comes from the page — and the particle field behind it (field.js). On a wide
// screen the phone jumps left and right between steps as on Roma's landing (sides.js; owner, 2026-10-29).
// Left out: the counting intro, the tilt under the cursor, magnetic buttons and the cursor.
import { phoneAt } from './sides.js';
export async function startJourney(root, { lang, reduced }) {
  var html = document.documentElement;
  var small = window.innerWidth < 760;
  function all(selector, scope) {
    return Array.prototype.slice.call((scope || root).querySelectorAll(selector));
  }

  // With «reduce motion» the page is simply there and the rail still marks the step on screen.
  if (reduced) {
    html.classList.add('no-motion');
    var items = all('.rail li');
    var seen = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          items.forEach(function (item) {
            item.classList.toggle('on', item.getAttribute('data-for') === entry.target.id);
          });
        });
      },
      { rootMargin: '-55% 0px -45% 0px' }
    );
    all('[data-section]').forEach(function (section) {
      seen.observe(section);
    });
    return function () {
      seen.disconnect();
      html.classList.remove('no-motion');
    };
  }
  html.classList.remove('no-motion');
  // The hero comes in as soon as GSAP is here; three.js and the field load meanwhile and start after it (below): on a
  // phone their start held the entrance back and made it stutter (owner, 2026-10-29: «подлагивания… первый скрин»).
  var stars = Promise.all([import('three'), import('./field.js')]);
  var loaded = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
  var gsap = loaded[0].gsap,
    ScrollTrigger = loaded[1].ScrollTrigger,
    Lenis = loaded[2].default;
  gsap.registerPlugin(ScrollTrigger);
  var lenis = null,
    undo = [],
    stopped = false,
    // What the scroll asks of the field; the field takes it over once it runs.
    field = { spread: 0, fade: 1, shiftX: small ? 0 : 2.2, zoom: 9 };
  function startStars() {
    stars
      .then(function (modules) {
        if (stopped) return;
        var running = modules[1].startField(modules[0], document.querySelector('.field'), small);
        if (!running) return;
        Object.assign(running, {
          spread: field.spread,
          fade: field.fade,
          shiftX: field.shiftX,
          zoom: field.zoom,
        });
        field = running;
        undo.push(running.destroy);
      })
      .catch(function () {});
  }
  undo.push(function () {
    stopped = true;
  });
  // The journey line cuts a hole for the phone: it redraws whenever the phone moves without a scroll.
  function moved() {
    window.dispatchEvent(new Event('dibsly:phone'));
  }
  function listen(target, type, handler, options) {
    target.addEventListener(type, handler, options);
    undo.push(function () {
      target.removeEventListener(type, handler, options);
    });
  }

  var context = gsap.context(function () {
    // ------------------------------------------------------------ smooth scroll
    // Wide screens only: on phones and tablets the steps snap (below), which a smoothed scroll would fight.
    if (window.innerWidth > 1080) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      var raf = function (time) {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      // The header's sheet (nav-menu.js) holds the page still while it is open.
      listen(document, 'dibsly:nav', function (event) {
        if (event.detail.open) lenis.stop();
        else lenis.start();
      });
      undo.push(function () {
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
      });
      Array.prototype.slice
        .call(document.querySelectorAll('a[href^="#"]'))
        .forEach(function (link) {
          listen(link, 'click', function (event) {
            var target = document.querySelector(link.getAttribute('href'));
            if (!target) return;
            event.preventDefault();
            lenis.scrollTo(target, { offset: -20 });
          });
        });
    }

    // ------------------------------------------------------------ the hero comes in (no tilt: Roma's frame stands)
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    // The page comes prerendered with these hidden (journey.css): nothing shows in its layout place first and then
    // jumps (owner, 2026-10-29: the phone flashed further left on a reload, «как будто 25-й кадр»).
    tl.fromTo('.hero .kicker', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1 })
      .fromTo(
        '.hero-title .word',
        // y as well: GSAP reads the CSS translateY(115%) that hides them as y in pixels (the words stayed down).
        { yPercent: 115, y: 0, rotate: 4 },
        { yPercent: 0, y: 0, rotate: 0, duration: 1.4, stagger: 0.07 },
        '-=0.7'
      )
      .to('.hero .fade-up', { y: 0, opacity: 1, duration: 1.2, stagger: 0.1 }, '-=1.0')
      .fromTo(
        '.hero-phone',
        { y: 160, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.8, onUpdate: moved },
        '-=1.5'
      );
    // Wide screens light the field at once; phones once the words are up, so its start does not cut into them.
    if (small) tl.call(startStars, null, 2.1);
    else startStars();

    // ------------------------------------------------------------ the field follows the page
    if (field) {
      ScrollTrigger.create({
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: function (self) {
          field.spread = self.progress * 0.9;
          field.zoom = 9 + self.progress * 3;
        },
      });
      ScrollTrigger.create({
        trigger: root.querySelector('.step'),
        start: 'top bottom',
        // The price and the finale are outside this component: elements, not selectors (the context scopes those).
        endTrigger: document.querySelector('#faq'),
        end: 'bottom top',
        onToggle: function (self) {
          field.fade = self.isActive ? 0.32 : 1;
          field.shiftX = self.isActive ? 0 : small ? 0 : 2.2;
        },
      });
      ScrollTrigger.create({
        trigger: document.querySelector('.finale'),
        start: 'top 80%',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: function (self) {
          field.spread = 0.9 - self.progress * 0.9;
          field.zoom = 12 - self.progress * 4.5;
          field.fade = 0.32 + self.progress * 0.9;
          field.shiftX = 0;
        },
      });
    }

    // ------------------------------------------------------------ titles and reveals
    all('.title').forEach(function (title) {
      gsap.from(title.querySelectorAll('.word'), {
        yPercent: 115,
        rotate: 3,
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.06,
        scrollTrigger: { trigger: title, start: 'top 85%' },
      });
    });
    all('.kicker').forEach(function (kicker) {
      if (kicker.closest('.hero')) return;
      gsap.from(kicker, {
        x: -24,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: kicker, start: 'top 90%' },
      });
    });
    var showItems = function (items) {
      gsap.to(items, {
        y: 0,
        opacity: 1,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.08,
        overwrite: true,
      });
    };
    ScrollTrigger.batch(all('.reveal'), {
      start: 'top 88%',
      onEnter: showItems,
      onEnterBack: showItems,
    });
    // Opened (or reloaded) further down the page: what is already above the screen is simply there.
    var placed = function () {
      var above = all('.reveal').filter(function (item) {
        return item.getBoundingClientRect().top < window.innerHeight * 0.88;
      });
      if (above.length) showItems(above);
      all('.title').forEach(function (title) {
        if (title.getBoundingClientRect().bottom < 0)
          gsap.set(title.querySelectorAll('.word'), { yPercent: 0, rotate: 0 });
      });
      ScrollTrigger.refresh();
    };

    var heroPhone = root.querySelector('.hero-phone');
    journey(heroPhone.querySelector('.screen'));
    // In the hero the phone stands level with «Особисті фінанси» (owner, 2026-10-28); by the first step it has settled
    // in the middle of the window, where the steps keep it. Never under the nav or past the window's bottom.
    var lift = root.querySelector('.phone-lift');
    var liftOffset = function () {
      if (window.innerWidth <= 1080) return 0;
      var kicker = root.querySelector('.hero .kicker'),
        top = 0;
      for (var node = kicker; node; node = node.offsetParent) top += node.offsetTop;
      var height = heroPhone.offsetHeight,
        centred = (window.innerHeight - height) / 2;
      return Math.max(84 - centred, Math.min(top - centred, centred - 16));
    };
    gsap.fromTo(
      lift,
      { y: liftOffset },
      {
        y: 0,
        ease: 'none',
        immediateRender: true,
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom 30%',
          scrub: 0.6,
          onUpdate: moved,
          invalidateOnRefresh: true,
        },
      }
    );
    gsap.to('.hero-copy', {
      yPercent: -10,
      opacity: 0.2,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: '40% top', end: 'bottom top', scrub: true },
    });
    gsap.to('.scroll-hint', {
      opacity: 0,
      scrollTrigger: { trigger: '.hero', start: '5% top', end: '20% top', scrub: true },
    });

    // ------------------------------------------------------------ left and right, as on Roma's landing
    // On a wide screen the phone jumps between the sides as his did: on a curve, lifted, smaller and turned edgewise
    // on the way (sides.js). The line keeps its own wave. On phones and tablets the phone stays in the middle.
    var magnet = root.querySelector('.phone-magnet'),
      model = null,
      shown = '';
    function measureSides() {
      gsap.set(magnet, { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0, rotationZ: 0 });
      shown = '';
      if (window.innerWidth <= 1080) {
        model = null;
        return;
      }
      var phone = heroPhone.getBoundingClientRect();
      model = {
        anchors: [root.querySelector('.hero')].concat(all('.step')).map(function (section) {
          return {
            top: section.getBoundingClientRect().top + window.scrollY,
            side: section.getAttribute('data-side') || 'right',
          };
        }),
        width: window.innerWidth,
        height: window.innerHeight,
        centre: phone.left + phone.width / 2,
      };
      follow();
    }
    function follow() {
      if (!model) return;
      var at = phoneAt(model, window.scrollY),
        key = [at.x, at.y, at.rotationY, at.rotationZ]
          .map(function (value) {
            return value.toFixed(2);
          })
          .join(':');
      if (key === shown) return;
      shown = key;
      moved();
      gsap.set(magnet, {
        x: at.x,
        y: at.y,
        scale: at.scale,
        rotationX: at.rotationX,
        rotationY: at.rotationY,
        rotationZ: at.rotationZ,
        transformPerspective: 1400,
      });
    }
    gsap.ticker.add(follow);
    ScrollTrigger.addEventListener('refresh', measureSides);
    undo.push(function () {
      gsap.ticker.remove(follow);
      ScrollTrigger.removeEventListener('refresh', measureSides);
    });
    measureSides();

    // ------------------------------------------------------------ phones and tablets: words fade under the phone
    // The phone sticks under the header with the steps' words going up behind it. Main hid them with a band of the
    // page's colour; over the particles that was a flat box, so here each step's words fade out as their top comes up
    // to the phone's bottom edge, and back in when one scrolls down again.
    var narrow = gsap.matchMedia();
    narrow.add('(max-width: 1080px)', function () {
      // One flick, one step (owner, 2026-10-29: «быстро листаю и текст быстро пролистывается… когда я листнул, идет
      // пролистывание до следующего скрина»): while the steps are on screen the page snaps to each step's words under
      // the phone (journey.css, html.snap-steps); past them, to the gallery, then it scrolls freely again.
      ScrollTrigger.create({
        trigger: root.querySelector('.journey'),
        // On from the very top: switched on only once the page moved, the first flick from the hero ran on unsnapped
        // and stopped short of step 01 with the hero's buttons still in view (owner, 2026-10-29).
        start: 'top bottom',
        // On through «Придивись ближче» (its rows no longer scroll sideways): switched off before it, the flick from
        // step 06 ran on unsnapped past its title (owner, 2026-10-30).
        endTrigger: document.querySelector('#closer'),
        end: 'bottom bottom',
        onToggle: function (self) {
          html.classList.toggle('snap-steps', self.isActive);
        },
        onRefresh: function (self) {
          html.classList.toggle('snap-steps', self.isActive);
        },
      });
      undo.push(function () {
        html.classList.remove('snap-steps');
      });
      // The caption under the phone shows the step in the middle of the window.
      var captions = all('.stage-caption'),
        steps = all('.step');
      var show = function (id) {
        captions.forEach(function (caption) {
          caption.classList.toggle('on', caption.getAttribute('data-for') === id);
        });
      };
      steps.forEach(function (step, index) {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 60%',
          end: 'bottom 60%',
          onEnter: function () {
            show(step.id);
          },
          onEnterBack: function () {
            show(step.id);
          },
          onLeaveBack: function () {
            if (!index) show(null);
          },
        });
      });
      return function () {
        show(null);
      };
    });
    undo.push(function () {
      narrow.revert();
    });

    // ------------------------------------------------------------ the rail
    var railItems = all('.rail li');
    all('[data-section]').forEach(function (section) {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: function (self) {
          if (!self.isActive) return;
          railItems.forEach(function (item) {
            item.classList.toggle('on', item.getAttribute('data-for') === section.id);
          });
        },
      });
    });
    // The rail belongs to the steps: past them (the gallery, the price) it steps aside.
    var rail = root.querySelector('.rail');
    ScrollTrigger.create({
      trigger: '.journey',
      start: 'top top',
      end: 'bottom 55%',
      onToggle: function (self) {
        rail.classList.toggle('away', !self.isActive);
      },
      // Opened further down (a reload, a link to the price): no toggle comes, the rail is put aside at once.
      onRefresh: function (self) {
        rail.classList.toggle('away', !self.isActive);
      },
    });

    if (document.readyState === 'complete') placed();
    else listen(window, 'load', placed);
    // The gallery, the price and the fonts change the page's height after the first paint.
    var pending = 0;
    var resize = new ResizeObserver(function () {
      clearTimeout(pending);
      pending = setTimeout(function () {
        ScrollTrigger.refresh();
      }, 200);
    });
    resize.observe(document.body);
    undo.push(function () {
      clearTimeout(pending);
      resize.disconnect();
    });
  }, root);

  // ================================================================ the journey: the hero's phone shows the app
  // Each step on the left plays its scene in the phone when it comes in: the app's own screens from the demo, cut,
  // faded, pushed or raised as a sheet, with a finger's taps, a notification, a highlight and a toast drawn over them.
  // Positions are the screen's points (402 × 874), as on the captures.
  function journey(screen) {
    if (!screen) return null;
    var live = screen.querySelector('.live'),
      strip = screen.querySelector('.screen-long');
    var frames = { live: live };
    // A page whose frames are not there yet (the English ones are shot later) keeps Main scrolling instead.
    var missing = false;
    function lost() {
      if (missing) return;
      missing = true;
      if (playing && playing !== 'hero') play('hero');
    }
    // The frames are a little shorter than the phone's screen: each one goes on below its picture in the colour of
    // its own bottom row (read once it has loaded), so nothing of the screen under it shows at the bottom edge.
    function floor(frame) {
      try {
        var canvas = document.createElement('canvas'),
          width = frame.naturalWidth;
        canvas.width = width;
        canvas.height = 1;
        var context = canvas.getContext('2d');
        context.drawImage(frame, 0, frame.naturalHeight - 1, width, 1, 0, 0, width, 1);
        // The row's background, not what is cut there: of its pixels by brightness, the one a quarter up.
        var row = context.getImageData(0, 0, width, 1).data,
          pixels = [];
        for (var i = 0; i < row.length; i += 4) pixels.push([row[i], row[i + 1], row[i + 2]]);
        pixels.sort(function (a, b) {
          return a[0] + a[1] + a[2] - b[0] - b[1] - b[2];
        });
        frame.style.backgroundColor =
          'rgb(' + pixels[Math.floor(pixels.length / 4)].join(',') + ')';
      } catch (error) {}
    }
    all('.frame', screen).forEach(function (frame) {
      frames[frame.getAttribute('data-frame')] = frame;
      if (frame.complete && !frame.naturalWidth) lost();
      else frame.addEventListener('error', lost);
      if (frame.complete && frame.naturalWidth) floor(frame);
      else
        frame.addEventListener('load', function () {
          floor(frame);
        });
    });
    // Under Main's strip, where it ends above the tab bar, the screen goes on in the strip's own bottom colour, not
    // the phone's (owner: a black band under «Кредити» when Main reached its end).
    function under() {
      floor(strip);
      live.style.backgroundColor = strip.style.backgroundColor;
    }
    if (strip.complete && strip.naturalWidth) under();
    else strip.addEventListener('load', under);
    var layers = Object.keys(frames).map(function (name) {
      return frames[name];
    });
    var fx = {};
    ['banner', 'bank', 'hl', 'tap', 'touch', 'app-toast'].forEach(function (name) {
      fx[name] = screen.querySelector('.fx .' + name);
    });
    var dim = screen.querySelector('.sheet-dim'),
      bar = screen.querySelector('.push-bar');
    // A second still picture over the first: in a scroll, the arriving frame's own bars fade in over the leaving
    // one's (the chat's opaque top bar turns into the translucent one over its scrolled answer, as in iOS).
    var bar2 = bar.cloneNode(false);
    bar.parentNode.insertBefore(bar2, bar.nextSibling);
    var current = live,
      timeline = null,
      loop = null,
      depth = 1,
      playing = null,
      hand = null;
    // Analytics' Flow, Trends and Capital tabs, x in points (their widths follow the language's words).
    var tabs = (screen.getAttribute('data-tabs') || '161,244,337').split(',').map(Number);
    // What sits elsewhere on the English frames (points, measured on the captures of 2026-12-06); the rest is the same
    // for both: the chat's last answer (its height) and its «Зберегти» (x), step 01's new draft (top, height: each one lands at the top of
    // «Активність», under the month's «Відкласти» tip) and the ✓ of the first one, and the ФОП's «До сплати» block and «Декларація і
    // податки» row ([top, height]: the English ФОП is a Pro Max frame, pushed from Main, 2026-12-06).
    var spot =
      lang === 'en'
        ? {
            answer: 178,
            save: 340,
            row1: [602, 52],
            row2: [602, 52],
            tick: 682,
            due: [110, 92],
            taxes: [316, 42],
          }
        : {
            answer: 154,
            save: 323,
            row1: [602, 52],
            row2: [602, 52],
            tick: 682,
            due: [117, 107],
            taxes: [345, 46],
          };

    // The hero: Main's looks go by sideways one after another, «Стандарт» (the live Main) first and last, under a status
    // bar that stands still (owner, 2026-12-12). Nothing moves until every picture is there.
    var main = live.querySelector('.live-page'),
      looks = screen.querySelector('.looks'),
      pages = all('.looks .look', screen);
    function startLoop() {
      if (loop) loop.kill();
      gsap.set(strip, { y: 0 });
      gsap.set(looks, { opacity: 1 });
      // x: 0 drops the shift the stylesheet keeps them aside with: GSAP would add its own to it.
      gsap.set(pages, { x: 0, xPercent: 100 });
      gsap.set(main, { xPercent: 0 });
      loop = gsap.timeline({ repeat: -1, delay: 2.2 });
      // The live Main is the first page and the last.
      var slide = { duration: 0.85, ease: 'power3.inOut' },
        at = 0;
      pages.forEach(function (page, index) {
        var before = pages[index - 1];
        if (before) loop.to(before, Object.assign({ xPercent: -100 }, slide), at);
        else loop.to(main, Object.assign({ xPercent: -100 }, slide), at);
        loop.fromTo(
          page,
          { xPercent: 100 },
          Object.assign({ xPercent: 0, immediateRender: false }, slide),
          at
        );
        at += 2.9;
      });
      loop.to(pages[pages.length - 1], Object.assign({ xPercent: -100 }, slide), at);
      // Set and moved apart: a fromTo here drew Main off the screen from the loop's first frame.
      loop.set(main, { xPercent: 100 }, at);
      loop.to(main, Object.assign({ xPercent: 0 }, slide), at + 0.01);
      loop.to({}, { duration: 2.2 });
    }
    function stopLoop() {
      if (!loop) return;
      loop.kill();
      loop = null;
      gsap.killTweensOf([looks, main].concat(pages));
      // A look caught on the way fades off the live Main, which is back in its place under it.
      gsap.set(main, { xPercent: 0 });
      gsap.to(looks, { opacity: 0, duration: 0.45, ease: 'power1.inOut' });
    }
    function x(pt) {
      return (pt / 402) * 100 + '%';
    }
    function y(pt) {
      return (pt / 874) * 100 + '%';
    }

    // A screen in a push without the status bar (the top 54 points).
    function barless() {
      return 'inset(' + (54 * screen.offsetWidth) / 402 + 'px 0px 0px 0px)';
    }
    // A rising sheet is cut along its own top edge on its frame (the points measured on the captures, the corners'
    // radius 40), so it rides exactly as it lands: no step when the whole frame comes in (owner: it jumped ~7 px).
    var sheetTops = {
      'b-form': 61.5,
      'b-cats': 71.5,
      'c-chat-top': 61.5,
      'h-payment': 61.5,
      // The IBAN step's sheets, on the Pro Max frames scaled to 402 points: the first over Main, the QR over it.
      'p-pay': 57.5,
      'p-filled': 57.5,
      'p-get': 57.5,
      'p-qr': 65.5,
    };
    function sheetEdge(name) {
      return function () {
        var pt = screen.offsetWidth / 402,
          top = (sheetTops[name] || 61.5) * pt;
        return 'inset(' + top + 'px 0px 0px 0px round ' + 40 * pt + 'px ' + 40 * pt + 'px 0px 0px)';
      };
    }
    // Shows a screen over the one in front: "fade", "soft" (a slower fade, where a list grows or shrinks), "cut", "push" (a page from the right), "pop" (back: the page
    // leaves to the right), "sheet" (from below) or "drop" (the sheet in front closes down onto the screen).
    // A push or a sheet stays hidden until its moment (no immediate render: a later sheet peeked under the screen).
    function show(tl, name, how, at) {
      var next = frames[name],
        last = current;
      if (!next || next === last) return;
      current = next;
      depth += 1;
      tl.set(next, { zIndex: depth, xPercent: 0, yPercent: 0 }, at);
      if (how === 'push') {
        // As in iOS (owner, 2026-10-28): the status bar stays and only the screens under it slide — both have
        // their own bar cut off while they move, and the arriving frame's bar (the same 09:41 on every frame)
        // stands still over them; once in place, the whole frame.
        depth += 1;
        tl.call(
          function () {
            bar.src = next.getAttribute('src');
          },
          null,
          at
        )
          .set(bar, { zIndex: depth, opacity: 1 }, at)
          .set([next, last], { clipPath: barless }, at)
          .fromTo(
            next,
            { xPercent: 100, opacity: 1 },
            { xPercent: 0, duration: 0.6, ease: 'power3.inOut', immediateRender: false },
            at
          )
          .to(last, { xPercent: -28, opacity: 0.4, duration: 0.6, ease: 'power3.inOut' }, at)
          .set(next, { clipPath: 'none' }, at + 0.6)
          .set(bar, { opacity: 0 }, at + 0.6);
      } else if (how === 'pop') {
        // Back, as in iOS: the page goes off to the right over the one it came from, which slides back in
        // from the left, both under the same still status bar.
        depth += 2;
        tl.call(
          function () {
            bar.src = next.getAttribute('src');
          },
          null,
          at
        )
          .set(last, { zIndex: depth - 1 }, at)
          .set(bar, { zIndex: depth, opacity: 1 }, at)
          .set([next, last], { clipPath: barless }, at)
          .fromTo(
            next,
            { xPercent: -28, opacity: 0.4 },
            {
              xPercent: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power3.inOut',
              immediateRender: false,
            },
            at
          )
          .to(last, { xPercent: 100, duration: 0.6, ease: 'power3.inOut' }, at)
          .set(next, { clipPath: 'none' }, at + 0.6)
          .set(bar, { opacity: 0 }, at + 0.6);
      } else if (how === 'drop') {
        // A sheet closing: it goes down along its own edge, and the screen under it comes out of the dimming.
        depth += 2;
        tl.set(next, { opacity: 1 }, at)
          .set(dim, { zIndex: depth - 1, opacity: 0.5 }, at)
          .set(last, { zIndex: depth, clipPath: sheetEdge(last.getAttribute('data-frame')) }, at)
          .to(last, { yPercent: 100, duration: 0.5, ease: 'power3.in' }, at)
          .to(dim, { opacity: 0, duration: 0.5, ease: 'power1.in' }, at);
      } else if (how === 'sheet') {
        // As in iOS (owner, 2026-10-28): the status bar stays, only the sheet rises — the frame's own bar is cut
        // off while it moves, its top corners rounded — and the screen under it dims (a layer between them that
        // fades out towards the bar); once up, the whole frame.
        depth += 1;
        tl.set(dim, { zIndex: depth - 1, opacity: 0 }, at)
          .set(next, { zIndex: depth, clipPath: sheetEdge(name) }, at)
          .fromTo(
            next,
            { yPercent: 100, opacity: 1 },
            { yPercent: 0, duration: 0.6, ease: 'power3.out', immediateRender: false },
            at
          )
          .to(dim, { opacity: 0.5, duration: 0.6, ease: 'power1.out' }, at)
          .set(next, { clipPath: 'none' }, at + 0.6)
          .set(dim, { opacity: 0 }, at + 0.6);
      } else {
        tl.fromTo(
          next,
          { opacity: 0 },
          {
            opacity: 1,
            duration: how === 'cut' ? 0.14 : how === 'soft' ? 0.8 : 0.5,
            ease: 'power1.inOut',
          },
          at
        );
      }
      tl.set(last, { opacity: 0, xPercent: 0, yPercent: 0, clipPath: 'none' });
    }
    // The «Витрату збережено» toast over the tab bar, its line the scene's own (the .app-toast's data-<scene>).
    function toast(tl, scene, at, until) {
      var box = fx['app-toast'],
        line = box.querySelector('span'),
        text = box.getAttribute('data-' + scene);
      if (text)
        tl.call(
          function () {
            line.textContent = text;
          },
          null,
          at
        );
      tl.fromTo(
        box,
        { yPercent: 60, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.5)', immediateRender: false },
        at
      ).to(box, { opacity: 0, yPercent: 30, duration: 0.45 }, until);
    }
    // Scrolls a screen to another capture of it: the content between its fixed top and bottom (points) moves up by
    // the distance measured between the two frames; the bars stay still over it and turn from the old frame's into
    // the new one's during the scroll's second two thirds (owner: the chat's black bar jumped to the translucent
    // one at the end); then the whole new frame.
    // Each frame is cut to the part of the band it fills, the cut kept still on the screen while the frame moves.
    function scroll(tl, name, at, distance, top, bottom) {
      var next = frames[name],
        last = current,
        move = { done: 0 };
      if (!next || next === last) return;
      current = next;
      depth += 2;
      function place() {
        var pt = screen.offsetWidth / 402,
          height = next.offsetHeight,
          gone = distance * move.done;
        gsap.set(last, {
          y: -gone * pt,
          clipPath: 'inset(' + (top + gone) * pt + 'px 0px ' + (height - bottom * pt) + 'px 0px)',
        });
        gsap.set(next, {
          y: (distance - gone) * pt,
          clipPath:
            'inset(' +
            top * pt +
            'px 0px ' +
            (height - (bottom - distance + gone) * pt) +
            'px 0px)',
        });
      }
      function bars() {
        var pt = screen.offsetWidth / 402,
          w = bar.offsetWidth + 'px',
          h = bar.offsetHeight + 'px',
          t = top * pt + 'px',
          b = bottom * pt + 'px';
        return (
          'polygon(0px 0px, ' +
          w +
          ' 0px, ' +
          w +
          ' ' +
          t +
          ', 0px ' +
          t +
          ', 0px ' +
          b +
          ', ' +
          w +
          ' ' +
          b +
          ', ' +
          w +
          ' ' +
          h +
          ', 0px ' +
          h +
          ')'
        );
      }
      depth += 1;
      tl.call(
        function () {
          bar.src = last.getAttribute('src');
          bar.style.backgroundColor = last.style.backgroundColor;
          bar2.src = next.getAttribute('src');
          bar2.style.backgroundColor = next.style.backgroundColor;
        },
        null,
        at
      )
        .set(last, { zIndex: depth - 2 }, at)
        .set(next, { zIndex: depth - 3, xPercent: 0, yPercent: 0, opacity: 1 }, at)
        .set(bar, { zIndex: depth - 1, opacity: 1, clipPath: bars }, at)
        .set(bar2, { zIndex: depth, opacity: 0, clipPath: bars }, at)
        .fromTo(
          move,
          { done: 0 },
          {
            done: 1,
            duration: 0.9,
            ease: 'power2.inOut',
            immediateRender: false,
            onStart: place,
            onUpdate: place,
          },
          at
        )
        .to(bar2, { opacity: 1, duration: 0.6, ease: 'power1.inOut' }, at + 0.3)
        .set(next, { y: 0, clipPath: 'none' }, at + 0.9)
        .set([bar, bar2], { opacity: 0, clearProps: 'clipPath' }, at + 0.9)
        .set(last, { opacity: 0, y: 0, clipPath: 'none' }, at + 0.9);
    }
    // The finger comes in a little below its first target, glides from tap to tap, presses (a ring spreads from
    // under it) and lifts away at the end.
    // The ring waits for its moment (no immediate render: the scene's last ring showed from its start).
    function tap(tl, px, py, at) {
      if (!hand) {
        hand = { x: Math.min(370, px + 40), y: Math.min(840, py + 90) };
        tl.set(fx.touch, { left: x(hand.x), top: y(hand.y), scale: 1.25, opacity: 0 }, at - 1.0).to(
          fx.touch,
          { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' },
          at - 1.0
        );
      }
      var glide = Math.min(0.75, 0.35 + Math.hypot(px - hand.x, py - hand.y) / 900);
      tl.to(
        fx.touch,
        { left: x(px), top: y(py), duration: glide, ease: 'power2.inOut' },
        at - glide - 0.06
      )
        .to(fx.touch, { scale: 0.78, duration: 0.1, ease: 'power2.in' }, at)
        .to(fx.touch, { scale: 1, duration: 0.22, ease: 'power2.out' }, at + 0.12)
        .fromTo(
          fx.tap,
          { left: x(px), top: y(py), scale: 0.6, opacity: 0.9 },
          { scale: 1.9, opacity: 0, duration: 0.6, ease: 'power2.out', immediateRender: false },
          at + 0.02
        );
      hand = { x: px, y: py };
    }
    function release(tl, at) {
      if (!hand) return;
      tl.to(fx.touch, { opacity: 0, scale: 1.2, duration: 0.4, ease: 'power2.out' }, at);
      hand = null;
    }
    function mark(tl, px, py, width, height, at, hold) {
      tl.set(
        fx.hl,
        { left: x(px), top: y(py), width: x(width), height: y(height), scale: 1.08, opacity: 0 },
        at
      )
        .to(fx.hl, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)' }, at)
        .to(fx.hl, { opacity: 0, duration: 0.4 }, at + (hold || 1.6));
    }
    // Back to a still screen: what a cut-short scene left half way is put straight — its timeline and every tween
    // still running on the screens and the effects are stopped, the notifications, toast, highlight and finger gone.
    function settle() {
      if (timeline) timeline.kill();
      timeline = null;
      var effects = Object.keys(fx)
        .map(function (name) {
          return fx[name];
        })
        .concat([dim, bar, bar2]);
      gsap.killTweensOf(layers.concat(effects));
      // The layers' order starts again from the screen in front: it only ever grew, and after a run through the
      // page the frames rose above the effects (z-index 50), hiding the marks and the finger on the last steps.
      depth = 1;
      layers.forEach(function (layer) {
        gsap.set(layer, {
          opacity: layer === current ? 1 : 0,
          xPercent: 0,
          yPercent: 0,
          y: 0,
          clipPath: 'none',
          zIndex: layer === current ? 1 : 0,
        });
      });
      gsap.set(effects, { opacity: 0, xPercent: 0, yPercent: 0, y: 0, scale: 1 });
      gsap.set([dim, bar, bar2], { zIndex: 0 });
      gsap.set([bar, bar2], { clearProps: 'clipPath' });
      hand = null;
    }

    var scenes = {
      hero: function (tl) {
        show(tl, 'live', 'fade', 0);
        tl.to(strip, { y: 0, duration: 0.9, ease: 'power2.inOut' }, 0);
        tl.call(startLoop, null, 0.9);
      },
      // A purchase with Apple Pay waits in «Активність»; one tap saves it and «Витрачено» grows.
      // «Активність» starts without payments (the live Main is a-d0's state, so its first frame comes in unseen); Apple
      // Pay's notification brings a draft, a bank's push a second one above it; the ✓ on the first (now the lower row)
      // saves it: it leaves, the toast says so and «Витрачено» grows (owner, task 17).
      auto: function (tl) {
        if (current === live) {
          tl.to(strip, { y: 0, duration: 0.9, ease: 'power2.inOut' }, 0);
          show(tl, 'a-d0', 'cut', 0.9);
        } else {
          show(tl, 'a-d0', 'fade', 0);
        }
        // The notifications come in from above the screen and leave fading out: a part of one left at the top
        // edge stayed on screen (owner: they «stuck»).
        tl.fromTo(
          fx.banner,
          { yPercent: -160, opacity: 1 },
          { yPercent: 0, duration: 0.8, ease: 'back.out(1.3)', immediateRender: false },
          1.4
        );
        show(tl, 'a-d1', 'soft', 2.3);
        mark(tl, 8, spot.row1[0], 386, spot.row1[1], 3.1, 1.6);
        tl.to(fx.banner, { yPercent: -160, opacity: 0, duration: 0.6, ease: 'power2.in' }, 3.6);
        // Then a bank's own push (Premium, any bank, iOS 27): its purchase is the next draft in «Активність».
        tl.fromTo(
          fx.bank,
          { yPercent: -160, opacity: 1 },
          { yPercent: 0, duration: 0.8, ease: 'back.out(1.3)', immediateRender: false },
          5.1
        );
        show(tl, 'a-d2', 'soft', 6.0);
        mark(tl, 8, spot.row2[0], 386, spot.row2[1], 6.8, 1.6);
        tl.to(fx.bank, { yPercent: -160, opacity: 0, duration: 0.6, ease: 'power2.in' }, 7.3);
        tap(tl, 361, spot.tick, 9.2);
        show(tl, 'a-d2-saved', 'soft', 9.35);
        release(tl, 9.9);
        toast(tl, 'auto', 9.8, 12.2);
        mark(tl, 146, 400, 104, 42, 10.2, 2.0);
      },
      // «+» → «Операція» → 8, 5 → «Вибери категорію» → «Кафе й ресторани»: saved.
      plus: function (tl) {
        show(tl, 'a-d2-saved', 'fade', 0);
        tap(tl, 348, 800, 1.3);
        show(tl, 'b-plus', 'fade', 1.45);
        tap(tl, 200, 602, 2.7);
        show(tl, 'b-form', 'sheet', 2.85);
        tap(tl, 131, 685, 4.2);
        show(tl, 'b-8', 'cut', 4.3);
        tap(tl, 131, 633, 4.95);
        show(tl, 'b-85', 'cut', 5.05);
        tap(tl, 201, 805, 6.1);
        show(tl, 'b-cats', 'sheet', 6.25);
        tap(tl, 71, 272, 7.6);
        show(tl, 'b-after', 'fade', 7.75);
        release(tl, 8.2);
        toast(tl, 'plus', 8.2, 10.8);
        mark(tl, 146, 418, 104, 46, 8.5, 2.0);
      },
      // On Main the finger taps Dibsly's button above «+»; the chat rises as a sheet with «таксі 230» and the expense
      // it made ready; «Зберегти» records it, then a question about the subscriptions gets its sum (1.1.6).
      ask: function (tl) {
        var open = 1.5;
        tl.set(strip, { y: 0 }, 0);
        show(tl, 'live', 'fade', 0);
        tap(tl, 349, 731, 1.3);
        release(tl, 1.8);
        show(tl, 'c-chat-top', 'sheet', open);
        mark(tl, 14, 198, 374, 192, open + 1.0, 1.8);
        tap(tl, spot.save, 328, open + 3.6);
        show(tl, 'c-chat-saved', 'soft', open + 3.75);
        release(tl, open + 4.3);
        show(tl, 'c-chat', 'soft', open + 6.2);
        mark(tl, 14, 409, 374, spot.answer, open + 7.4, 2.6);
      },
      // Analytics' four tabs one by one (Categories → Flow → Trends → Capital, the tabs measured on the frames: the
      // screen's data-tabs, as wide as their words).
      analytics: function (tl) {
        show(tl, 'd-analytics', 'push', 0);
        [
          ['d-cashflow', 1.6],
          ['d-trends', 3.0],
          ['d-capital', 4.4],
        ].forEach(function (step, index) {
          tap(tl, tabs[index], 195, step[1]);
          show(tl, step[0], 'cut', step[1] + 0.12);
        });
        release(tl, 4.9);
      },
      // The calendar: the month, then as a list, then a payment (MEGOGO) opened.
      calendar: function (tl) {
        show(tl, 'h-calendar', 'push', 0);
        tap(tl, 306, 84, 1.5);
        show(tl, 'h-calendar-list', 'fade', 1.65);
        tap(tl, 200, 376, 3.2);
        show(tl, 'h-payment', 'sheet', 3.35);
        release(tl, 3.8);
      },
      // The plan with what went over it (the two red tiles, «Підписки» and «Доставка»), then the goals with when
      // they come («Відпустка» first: its «У такому темпі» line).
      plan: function (tl) {
        show(tl, 'c-plan', 'push', 0);
        mark(tl, 22, 388, 170, 110, 0.9, 2.0);
        show(tl, 'c-goals', 'push', 3.3);
        mark(tl, 66, 366, 236, 28, 4.2, 2.2);
      },
      // Savings shared with Настя: this month's «з них Настя», the parts under «Де лежать», then down to the accounts:
      // «Разом · Мої · Настя» and the shared «Відпустка разом». The scroll stops above Dibsly's button (700), which
      // stays where it is.
      together: function (tl) {
        show(tl, 'i-savings', 'push', 0);
        mark(tl, 12, 176, 372, 26, 0.9, 1.8);
        mark(tl, 24, 604, 354, 72, 3.1, 1.8);
        scroll(tl, 'i-savings-accounts', 5.3, 228.5, 108, 700);
        mark(tl, 28, 445, 346, 46, 6.4, 1.8);
        mark(tl, 22, 707, 358, 46, 8.6, 1.8);
      },
      // Pay by IBAN (owner, 2026-12-06: «Оплата за IBAN» in place of «Хто кому винен»; debts and credits are in the
      // gallery). Main → «+» → IBAN → «Оплатити за IBAN» → «Вставити»: the payment fills itself (recipient and sum,
      // then IBAN, ІПН and purpose, then «Оплатити»); closed, and «+» → IBAN → «Отримати оплату» → monobank's QR.
      // The p-* frames are an iPhone 17 Pro Max's (440 points wide), so their points here are scaled to 402.
      pay: function (tl) {
        show(tl, 'p-main', 'fade', 0);
        tap(tl, 334, 806, 1.2);
        show(tl, 'p-plus', 'fade', 1.35);
        tap(tl, 206, 737, 2.4);
        show(tl, 'p-iban', 'soft', 2.55);
        tap(tl, 250, 684, 3.6);
        show(tl, 'p-pay', 'sheet', 3.75);
        mark(tl, 15, 131, 366, 94, 4.6, 1.5);
        tap(tl, 106, 281, 6.4);
        show(tl, 'p-filled', 'soft', 6.55);
        release(tl, 7.0);
        mark(tl, 15, 135, 367, 147, 7.3, 1.6);
        mark(tl, 15, 297, 367, 167, 9.1, 1.6);
        mark(tl, 15, 781, 371, 45, 10.9, 1.4);
        tap(tl, 39, 96, 12.7);
        show(tl, 'p-main', 'drop', 12.85);
        tap(tl, 334, 806, 13.9);
        show(tl, 'p-plus', 'fade', 14.05);
        tap(tl, 206, 737, 14.9);
        show(tl, 'p-iban', 'soft', 15.05);
        tap(tl, 250, 737, 16.0);
        show(tl, 'p-get', 'sheet', 16.15);
        tap(tl, 200, 197, 17.4);
        show(tl, 'p-qr', 'sheet', 17.55);
        release(tl, 18.0);
        mark(tl, 15, 200, 371, 346, 18.4, 2.2);
      },
      invest: function (tl) {
        show(tl, 'c-invest', 'push', 0);
        // «Прибуток +2 263,71 USD · +25,2%» (its line 197.5–211 points on the frames, the three tiles from 225).
        mark(tl, 10, 191, 290, 26, 0.9, 2.4);
      },
      fop: function (tl) {
        show(tl, 'c-fop', 'push', 0);
        // «До сплати за IV кв. … до 19 лют. 2027», then «Декларація і податки · 9 лют. 2027» (its row 344–391.5
        // points on the frames, «Сплатити» under it).
        mark(tl, 10, spot.due[0], 300, spot.due[1], 0.9, 2.0);
        mark(tl, 18, spot.taxes[0], 366, spot.taxes[1], 3.2, 2.0);
      },
    };

    function play(name) {
      if (missing) name = 'hero';
      if (!scenes[name] || name === playing) return;
      playing = name;
      settle();
      if (name !== 'hero') stopLoop();
      timeline = gsap.timeline();
      scenes[name](timeline);
    }
    Promise.all(
      [strip].concat(pages).map(function (image) {
        return image.decode();
      })
    ).then(
      function () {
        if (!playing || playing === 'hero') startLoop();
      },
      function () {}
    );

    // Each step plays its scene as it comes in, and going back up plays the one before.
    var order = all('[data-scene]');
    order.forEach(function (section, index) {
      if (index === 0) return;
      var before = order[index - 1].getAttribute('data-scene');
      ScrollTrigger.create({
        // One column up to 1080 px (the layout's own break, not main's 760): a scene starts with its step, at the same
        // mark as the caption under the phone (owner, 2026-10-29: with Safari's bars hidden the screen is taller than a
        // step, and at 88% the next step's scene played under step 01's caption).
        trigger: section,
        start: window.innerWidth <= 1080 ? 'top 60%' : 'top 55%',
        onEnter: function () {
          play(section.getAttribute('data-scene'));
        },
        onLeaveBack: function () {
          play(before);
        },
      });
    });
    return { play: play };
  }

  return function () {
    context.revert();
    if (lenis) lenis.destroy();
    undo.forEach(function (step) {
      step();
    });
  };
}
