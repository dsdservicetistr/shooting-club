// ตัวสร้างหน้า 3 หน้า (หน้าแรก / สมาชิก / ผลแข่งและภาพ)
// ใช้ร่วมกันทั้ง 2 เว็บ ต่างกันที่ข้อความ (strings.js) และสไตล์ (theme.css)
(function () {
  'use strict';
  var C = window.CLUB, esc = C.esc;
  var T, D, Q = '';

  /* ---------- กราฟิกเป้ายิง (วงคะแนน 1-10) ---------- */
  function targetSvg() {
    var cx = 200, cy = 200, rings = '', nums = '';
    for (var i = 1; i <= 10; i++) { // วาดวงนอกสุด (1) เข้าหาวงใน (10)
      var r = 20 * (11 - i);
      rings += '<circle class="tg-ring' + (i >= 7 ? ' tg-dark' : '') + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
      if (i <= 9) nums += '<text class="tg-num' + (i >= 7 ? ' tg-num-on-dark' : '') + '" x="' + (cx + 20 * (10.5 - i)) + '" y="' + (cy + 4) + '">' + i + '</text>';
    }
    var holes = [[205, 193], [194, 207], [212, 214], [183, 188], [226, 180], [171, 222]]
      .map(function (h) { return '<circle class="tg-hole" cx="' + h[0] + '" cy="' + h[1] + '" r="4.5"/>'; }).join('');
    return '<svg class="target" viewBox="0 0 400 400" role="img" aria-label="เป้ายิงปืนที่มีวงคะแนน 1 ถึง 10">' +
      rings + '<circle class="tg-ten" cx="200" cy="200" r="8"/>' + nums + holes + '</svg>';
  }

  /* ---------- โครงหน้า: หัว / ท้าย ---------- */
  function pageFile() { return document.body.getAttribute('data-page') + '.html'; }

  function ytId(v) {
    v = String(v || '').trim();
    var m = v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : '');
  }
  function ytThumbOar(id) { return 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/oardefault.jpg'; }
  function ytThumb(id) { return 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg'; }


  // คลิปสั้นจากแท็บ Gallery (type = video) แสดงใต้ส่วน "สำหรับผู้สนใจ" — จำนวนตาม home_videos (ปกติ 3, 0 = ซ่อน)
  function clipsHtml(cfg) {
    var n = cfg.home_videos === undefined || cfg.home_videos === '' ? 3 : Math.max(0, Number(cfg.home_videos) || 0);
    var vids = (D.gallery || []).filter(function (x) { return x.type === 'video' && x.youtube; }).slice(0, n);
    if (!vids.length) return '';
    return '<h3 class="clips-h">' + esc(T.clips.title) + '</h3><ul class="clip-grid">' + vids.map(function (v) {
      return '<li><button type="button" class="video vert" data-yt="' + esc(v.youtube) + '" aria-label="' + esc(T.results.playVideo) + '">' +
        '<img src="' + esc(ytThumbOar(v.youtube)) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + esc(ytThumb(v.youtube)) + '\'" onload="if(this.naturalWidth&&this.naturalWidth<=130&&!this.dataset.fb){this.dataset.fb=1;this.src=\'' + esc(ytThumb(v.youtube)) + '\'}">' +
        '<span class="play" aria-hidden="true"></span></button>' +
        (v.caption ? '<p class="clip-cap">' + esc(v.caption) + '</p>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  // เปิดภาพขยาย (ใช้ร่วมกันทั้งหน้าแรกและหน้าผลแข่ง)
  function lightboxHtml() {
    return '<dialog id="lb" class="lightbox"><button type="button" class="lb-close" aria-label="ปิด">&times;</button><button type="button" class="lb-nav lb-prev" aria-label="ภาพก่อนหน้า">&lsaquo;</button><img id="lb-img" alt=""><button type="button" class="lb-nav lb-next" aria-label="ภาพถัดไป">&rsaquo;</button><p id="lb-cap" class="lb-cap"></p></dialog>';
  }
  function makeLightbox() {
    var lb = document.getElementById('lb'), img = document.getElementById('lb-img'), cap = document.getElementById('lb-cap');
    var list = [], idx = 0;
    function open(i) {
      idx = (i + list.length) % list.length;
      img.src = list[idx].full || list[idx].thumb; cap.textContent = list[idx].caption || '';
      if (!lb.open) lb.showModal();
    }
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.querySelector('.lb-prev').addEventListener('click', function () { open(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { open(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    return { open: open, set: function (photos) { list = photos; } };
  }
  // วิดีโอ YouTube: กดที่ภาพปกแล้วค่อยโหลดตัวเล่น (หน้าเว็บจึงเบา)
  function wireVideos(root) {
    root.addEventListener('click', function (e) {
      var v = e.target.closest('.video');
      if (!v) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.getAttribute('data-yt')) + '?autoplay=1';
      f.title = 'วิดีโอ'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
      f.className = 'video-frame' + (v.classList.contains('vert') ? ' vert' : ''); v.replaceWith(f);
    });
  }

  function header(cfg) {
    var logo = cfg.logo ? '<img class="brand-logo" src="' + esc(C.driveImg(cfg.logo, 600)) + '" alt="">' : '';
    var pages = [['index', T.nav.home], ['members', T.nav.members], ['results', T.nav.results]];
    var cur = document.body.getAttribute('data-page');
    var links = pages.map(function (p) {
      return '<a href="' + p[0] + '.html' + Q + '"' + (p[0] === cur ? ' aria-current="page"' : '') + '>' + esc(p[1]) + '</a>';
    }).join('');
    return '<div class="wrap bar"><a class="brand" href="index.html' + Q + '">' + logo +
      '<span class="brand-name">' + esc(cfg.club_name) + '</span></a><nav class="nav" aria-label="เมนูหลัก">' + links + '</nav></div>';
  }

  function footer(cfg) {
    var other = T.other;
    return '<div class="wrap foot">' +
      '<p class="foot-name">' + esc(cfg.club_name) + '</p>' +
      '<p class="foot-note">' + esc(T.footNote) + '</p>' +
      '<div class="switcher" role="group" aria-label="' + esc(T.switcherLabel) + '">' +
      '<span class="switcher-label">' + esc(T.switcherLabel) + '</span>' +
      '<span class="seg-wrap">' +
      '<a class="seg' + (T.theme === 'formal' ? ' is-on' : '') + '" href="' + (T.theme === 'formal' ? '#' : '../formal/' + pageFile() + Q) + '"' + (T.theme === 'formal' ? ' aria-current="true"' : '') + '>' + esc(T.segFormal) + '</a>' +
      '<a class="seg' + (T.theme === 'casual' ? ' is-on' : '') + '" href="' + (T.theme === 'casual' ? '#' : '../casual/' + pageFile() + Q) + '"' + (T.theme === 'casual' ? ' aria-current="true"' : '') + '>' + esc(T.segCasual) + '</a>' +
      '</span></div>' +
      (C.isDemo() ? '<p class="demo-note">กำลังแสดงข้อมูลตัวอย่าง</p>' : '') +
      '</div>';
  }

  /* ---------- หน้าแรก ---------- */
  function photoLi(p, i) {
    return '<li><button type="button" class="photo" data-i="' + i + '" aria-label="' + esc(T.results.openPhoto) + '"><img src="' + esc(p.thumb) + '" alt="' + esc(p.caption || '') + '" loading="lazy" referrerpolicy="no-referrer"></button>' +
      (p.caption ? '<p class="cap">' + esc(p.caption) + '</p>' : '') + '</li>';
  }

  function renderHome(cfg) {
    var h = '';
    var founded = cfg.founded_year ? '<p class="hero-meta">' + esc(T.foundedPrefix) + esc(cfg.founded_year) + '</p>' : '';
    h += '<section class="hero"><div class="wrap hero-in">' +
      '<div class="hero-text"><h1>' + esc(cfg.club_name) + '</h1>' +
      '<p class="hero-slogan">' + esc(cfg[T.sloganKey] || '') + '</p>' + founded +
      '<p class="hero-lead">' + esc(T.heroLead) + '</p>' +
      '<div class="hero-cta"><a class="btn btn-primary" href="#join">' + esc(T.ctaJoin) + '</a>' +
      '<a class="btn btn-quiet" href="members.html' + Q + '">' + esc(T.ctaMembers) + '</a></div></div>' +
      '<div class="hero-art" aria-hidden="false">' + targetSvg() + '</div></div></section>';

    // รูปหมู่ต้อนรับผู้เริ่มต้น: ใช้รูปแรก ๆ ของ Highlights (จำนวนตาม group_photos, ปกติ 3)
    var all = (D.highlights || []).filter(function (x) { return x.thumb; });
    var nGroup = cfg.group_photos === undefined || cfg.group_photos === '' ? 3 : Math.max(0, Number(cfg.group_photos) || 0);
    var group = all.slice(0, nGroup);
    h += '<section class="block welcome"><div class="wrap"><h2>' + esc(T.welcome.title) + '</h2><p class="welcome-lead">' + esc(T.welcome.lead) + '</p>' +
      '<ul class="assure">' + T.welcome.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      (group.length ? '<ul class="photo-grid group-grid">' + group.map(function (p, i) { return photoLi(p, i); }).join('') + '</ul>' : '') +
      '<p class="welcome-cta"><a class="btn btn-primary" href="#join">' + esc(T.ctaJoin) + '</a></p></div></section>';

    h += '<section class="block"><div class="wrap narrow"><h2>' + esc(T.about.title) + '</h2>' +
      T.about.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></section>';

    // สิ่งที่ชมรมมีให้ (ไม่ระบุจำนวนนัดหรือราคา — รายละเอียดสอบถามที่ชมรม)
    h += '<section class="block block-tint"><div class="wrap"><h2>' + esc(T.perks.title) + '</h2><div class="perks">' +
      T.perks.items.map(function (it) { return '<article class="perk"><h3>' + esc(it[0]) + '</h3><p>' + esc(it[1]) + '</p></article>'; }).join('') +
      '</div>' +
      clipsHtml(cfg) +
      (cfg.venue ? '<p class="venue">' + esc(T.venuePrefix) + esc(cfg.venue) + '</p>' : '') +
      '</div></section>';

    // รูปกิจกรรม (แท็บ Highlights — ที่เหลือหลังรูปหมู่ด้านบน; เลือกและเรียงลำดับโดยแอดมิน)
    var limit = Number(cfg.highlights_limit) || 6;
    var hl = all.slice(0, Math.max(limit, nGroup));
    var rest = hl.slice(nGroup);
    if (rest.length) {
      h += '<section class="block"><div class="wrap"><h2>' + esc(T.highlights.title) + '</h2><ul class="photo-grid hl-grid">' +
        rest.map(function (p, i) { return photoLi(p, i + nGroup); }).join('') + '</ul></div></section>';
    }
    if (hl.length) h += lightboxHtml();

    // วิดีโอ (YouTube) — แสดงเมื่อมีลิงก์ และ video_show ไม่ใช่ 0
    var vid = cfg.video_id || ytId(cfg.video_url);
    var vidOn = cfg.video_show === undefined || cfg.video_show === '' || C.isOn(cfg.video_show);
    if (vid && vidOn) {
      h += '<section class="block block-tint"><div class="wrap"><h2>' + esc(cfg.video_title || T.video.title) + '</h2>' +
        '<div class="video-one"><button type="button" class="video" data-yt="' + esc(vid) + '" aria-label="' + esc(T.results.playVideo) + '"><img src="' + esc(ytThumb(vid)) + '" alt="" loading="lazy"><span class="play" aria-hidden="true"></span></button></div></div></section>';
    }

    h += '<section class="block"><div class="wrap narrow"><h2>' + esc(T.safety.title) + '</h2><p>' + esc(T.safety.body) + '</p></div></section>';

    var applyNote = cfg.apply_note ? '<p class="apply-note">' + esc(cfg.apply_note) + '</p>' : '';
    var applyUrl = /^https?:\/\//i.test(String(cfg.apply_url || '')) ? cfg.apply_url : '';
    var apply = applyUrl
      ? '<p class="apply"><a class="btn btn-primary btn-big" href="' + esc(applyUrl) + '" target="_blank" rel="noopener">' + esc(cfg.apply_label || T.join.applyBtn) + '</a></p>'
      : '<p class="apply-soon">' + esc(T.join.applySoon) + '</p>';
    h += '<section class="block join" id="join"><div class="wrap narrow"><h2>' + esc(T.join.title) + '</h2><p>' + esc(T.join.body) + '</p>' + applyNote + apply +
      '<p class="join-phone"><a href="' + esc(C.telHref(cfg.contact_phone)) + '">' + esc(cfg.contact_phone) + '</a></p>' +
      '<p class="join-who">' + esc(T.join.contactPrefix) + esc(cfg.contact_name || '') + '</p>' +
      '<p class="notice">' + esc(T.join.notice) + '</p></div></section>';
    return { html: h, hl: hl };
  }

  function wireHome(r) {
    wireVideos(document.getElementById('app'));
    if (!r.hl.length) return;
    var lb = makeLightbox(); lb.set(r.hl);
    document.getElementById('app').addEventListener('click', function (e) {
      var p = e.target.closest('.photo'); if (p) lb.open(Number(p.getAttribute('data-i')));
    });
  }

  /* ---------- สมาชิก ---------- */
  // ชื่อ/นามสกุล: ใช้คอลัมน์ first_name/last_name ถ้ามี ไม่มีก็แยกจาก full_name ที่ช่องว่างแรก
  function nameParts(m) {
    var f = String(m.first_name || '').trim(), l = String(m.last_name || '').trim();
    if (f || l) return [f, l];
    var t = String(m.full_name || '').trim().split(/\s+/);
    return [t[0] || '', t.slice(1).join(' ')];
  }
  function fullName(m) { var p = nameParts(m); return (p[0] + ' ' + p[1]).trim(); }
  // ชื่อไทย: ชื่อกับนามสกุลต้องไม่ถูกตัดกลางคำ
  function nm(w) { return w ? '<span class="nm">' + esc(w) + '</span>' : ''; }
  function fmtName(m) { var p = nameParts(m); return nm(p[0]) + (p[1] ? ' ' + nm(p[1]) : ''); }

  function photoHtml(m) {
    var ch = esc((fullName(m) || '?').charAt(0));
    return m.photo
      ? '<img src="' + esc(C.driveImg(m.photo, 500)) + '" alt="' + esc(fullName(m)) + '" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'ph-empty\',textContent:\'' + ch + '\'}))">'
      : '<span class="ph-empty">' + ch + '</span>';
  }

  // รางวัลของผู้นำ (แท็บ Awards ผูกด้วย member_id): สนาม รูป คะแนน
  function awardsHtml(m) {
    var list = (D.awards || []).filter(function (a) { return String(a.member_id) === String(m.id); });
    if (!list.length) return '';
    return '<div class="awards"><h4>' + esc(T.members.awardsTitle) + '</h4><ul class="award-list">' + list.map(function (a) {
      var meta = [a.venue, C.thaiDate(a.date)].filter(Boolean).join(' · ');
      return '<li class="award">' + (a.photo ? '<div class="award-photo"><img src="' + esc(C.driveImg(a.photo, 800)) + '" alt="" loading="lazy" referrerpolicy="no-referrer"></div>' : '') +
        '<div class="award-body"><p class="award-title">' + esc(a.title) + '</p>' +
        (meta ? '<p class="award-meta">' + esc(meta) + '</p>' : '') +
        (a.score !== '' && a.score != null ? '<p class="award-score">' + esc(T.members.scoreLabel) + ' <b>' + esc(a.score) + '</b></p>' : '') + '</div></li>';
    }).join('') + '</ul></div>';
  }

  // ประธาน/รองประธาน (ช่อง role มีคำว่า "ประธาน") แสดงเป็นแถวใหญ่: รูปซ้าย + ตำแหน่ง + ชื่อ + คำโปรย + รางวัล
  function isLeader(m) { return /ประธาน/.test(String(m.role || '')); }
  function leaderRow(m) {
    return '<li class="member leader-row" data-name="' + esc(fullName(m)) + '"><div class="member-photo">' + photoHtml(m) + '</div>' +
      '<div class="leader-text"><p class="leader-role">' + esc(m.role) + '</p><h3 class="member-name">' + fmtName(m) + '</h3>' +
      (m.tagline ? '<p class="leader-tagline">' + esc(m.tagline) + '</p>' : '') +
      awardsHtml(m) + '</div></li>';
  }

  // คนอื่น ๆ: การ์ดเล็ก รูป + ชื่อ + นามสกุล (คนละบรรทัด) + ตำแหน่ง (ว่าง = สมาชิกทั่วไป)
  function memberCard(m) {
    var p = nameParts(m);
    return '<li class="member" data-name="' + esc(fullName(m)) + '"><div class="member-photo">' + photoHtml(m) + '</div>' +
      '<p class="member-name"><span class="nm-first">' + nm(p[0]) + '</span>' + (p[1] ? '<span class="nm-last">' + nm(p[1]) + '</span>' : '') + '</p>' +
      '<p class="member-role">' + esc(m.role || T.members.noRole) + '</p></li>';
  }

  function renderMembers() {
    var list = D.members || [];
    var h = '<section class="block page-head"><div class="wrap"><h1>' + esc(T.members.title) + '</h1><p>' + esc(T.members.lead) + '</p>' +
      '<p class="notice">' + esc(T.members.consentNote) + '</p>' +
      '<label class="search"><span class="sr">' + esc(T.members.searchLabel) + '</span>' +
      '<input id="q" type="search" placeholder="' + esc(T.members.searchPlaceholder) + '" autocomplete="off"></label>' +
      '<p id="q-result" class="q-result" role="status"></p></div></section>';
    if (!list.length) return h + '<section class="block"><div class="wrap"><p class="empty">' + esc(T.members.empty) + '</p></div></section>';

    var leaders = list.filter(isLeader), rest = list.filter(function (m) { return !isLeader(m); });
    if (leaders.length) {
      h += '<section class="block member-group member-leaders"><div class="wrap"><h2>' + esc(T.members.leadersTitle) + '</h2>' +
        '<ul class="leader-list">' + leaders.map(leaderRow).join('') + '</ul></div></section>';
    }
    if (rest.length) {
      h += '<section class="block member-group"><div class="wrap"><h2>' + esc(T.members.restTitle) + '</h2>' +
        '<ul class="member-grid">' + rest.map(memberCard).join('') + '</ul></div></section>';
    }
    return h;
  }

  function wireSearch() {
    var q = document.getElementById('q');
    if (!q) return;
    var out = document.getElementById('q-result');
    q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase(), n = 0;
      document.querySelectorAll('.member').forEach(function (li) {
        var hit = !v || li.getAttribute('data-name').toLowerCase().indexOf(v) >= 0;
        li.hidden = !hit; if (hit) n++;
      });
      document.querySelectorAll('.member-group').forEach(function (g) {
        g.hidden = !g.querySelector('.member:not([hidden])');
      });
      out.textContent = v ? (n ? T.members.found.replace('{n}', n) : T.members.notFound) : '';
    });
  }

  /* ---------- ผลแข่งและภาพ ---------- */
  function resultTable(rows) {
    if (!rows.length) return '';
    rows = rows.slice().sort(function (a, b) { return (Number(a.rank) || 999) - (Number(b.rank) || 999); });
    var hasScore = rows.some(function (r) { return r.score !== '' && r.score != null; });
    var hasAward = rows.some(function (r) { return r.award; });
    var h = '<table class="scores"><thead><tr><th scope="col">' + esc(T.results.rank) + '</th><th scope="col">' + esc(T.results.name) + '</th>' +
      (hasScore ? '<th scope="col" class="num">' + esc(T.results.score) + '</th>' : '') +
      (hasAward ? '<th scope="col">' + esc(T.results.award) + '</th>' : '') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr><td class="rank">' + esc(r.rank) + '</td><td>' + esc(r.member_name) + '</td>' +
        (hasScore ? '<td class="num">' + esc(r.score) + '</td>' : '') +
        (hasAward ? '<td>' + esc(r.award) + '</td>' : '') + '</tr>';
    });
    return h + '</tbody></table>';
  }

  function yearContent(year) {
    var comps = (D.competitions || []).filter(function (c) { return String(c.year) === String(year); });
    var h = '';
    if (!comps.length) h += '<p class="empty">' + esc(T.results.noComp) + '</p>';
    comps.forEach(function (c) {
      var rows = (D.results || []).filter(function (r) { return r.competition_id === c.id; });
      var meta = [C.thaiDate(c.date), c.venue, c.category].filter(Boolean).join(' · ');
      h += '<article class="comp"><h3>' + esc(c.name) + '</h3>' + (meta ? '<p class="comp-meta">' + esc(meta) + '</p>' : '') +
        (c.summary ? '<p class="comp-sum">' + esc(c.summary) + '</p>' : '') + resultTable(rows) + '</article>';
    });

    var g = (D.gallery || []).filter(function (x) { return String(x.year) === String(year); });
    var photos = g.filter(function (x) { return x.type === 'photo' && x.thumb; });
    var vids = g.filter(function (x) { return x.type === 'video' && x.youtube; });
    h += '<h2 class="gal-h">' + esc(T.results.galleryTitle) + '</h2>';
    if (!photos.length && !vids.length) h += '<p class="empty">' + esc(T.results.noGallery) + '</p>';
    if (photos.length) {
      h += '<ul class="photo-grid">' + photos.map(function (p, i) {
        return '<li><button type="button" class="photo" data-i="' + i + '" aria-label="' + esc(T.results.openPhoto) + '"><img src="' + esc(p.thumb) + '" alt="' + esc(p.caption || '') + '" loading="lazy"></button>' +
          (p.caption ? '<p class="cap">' + esc(p.caption) + '</p>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    if (vids.length) {
      h += '<ul class="video-grid">' + vids.map(function (v) {
        return '<li><button type="button" class="video" data-yt="' + esc(v.youtube) + '" aria-label="' + esc(T.results.playVideo) + '"><img src="' + esc(ytThumb(v.youtube)) + '" alt="" loading="lazy"><span class="play" aria-hidden="true"></span></button>' +
          (v.caption ? '<p class="cap">' + esc(v.caption) + '</p>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    return { html: h, photos: photos };
  }

  function renderResults() {
    var years = {};
    (D.competitions || []).forEach(function (c) { years[c.year] = 1; });
    (D.gallery || []).forEach(function (x) { years[x.year] = 1; });
    var ys = Object.keys(years).filter(Boolean).sort(function (a, b) { return b - a; });
    var h = '<section class="block page-head"><div class="wrap"><h1>' + esc(T.results.title) + '</h1><p>' + esc(T.results.lead) + '</p></div></section>';
    if (!ys.length) return h + '<section class="block"><div class="wrap"><p class="empty">' + esc(T.results.empty) + '</p></div></section>';
    h += '<section class="block"><div class="wrap"><div class="tabs" role="tablist" aria-label="เลือกปี">' +
      ys.map(function (y) { return '<button type="button" role="tab" class="tab" data-y="' + y + '">' + esc(T.results.yearPrefix) + y + '</button>'; }).join('') +
      '</div><div id="year-body" class="year-body" role="tabpanel"></div></div></section>' + lightboxHtml();
    return { html: h, years: ys };
  }

  function wireResults(ys) {
    var body = document.getElementById('year-body');
    var tabs = document.querySelectorAll('.tab');
    var lb = makeLightbox();

    function show(year) {
      var c = yearContent(year);
      body.innerHTML = c.html; lb.set(c.photos);
      tabs.forEach(function (t) { var on = t.getAttribute('data-y') === String(year); t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
      history.replaceState(null, '', '#' + year);
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-y')); }); });
    body.addEventListener('click', function (e) {
      var p = e.target.closest('.photo'); if (p) lb.open(Number(p.getAttribute('data-i')));
    });
    wireVideos(body);

    var want = location.hash.replace('#', '');
    show(ys.indexOf(want) >= 0 ? want : ys[0]);
  }

  /* ---------- เริ่มทำงาน ---------- */
  function fail(msg) {
    document.getElementById('app').innerHTML = '<section class="block"><div class="wrap narrow"><p class="empty">' + esc(msg) + '</p></div></section>';
  }

  function start(strings) {
    T = strings;
    Q = /[?&]demo=1/.test(location.search) ? '?demo=1' : '';
    var page = document.body.getAttribute('data-page');
    C.loadAll().then(function (data) {
      D = data;
      var cfg = D.config || {};
      document.title = (page === 'index' ? '' : T.nav[{ members: 'members', results: 'results' }[page]] + ' | ') + (cfg.club_name || '');
      document.getElementById('site-header').innerHTML = header(cfg);
      document.getElementById('site-footer').innerHTML = footer(cfg);
      var app = document.getElementById('app');
      if (page === 'index') { var hr = renderHome(cfg); app.innerHTML = hr.html; wireHome(hr); }
      else if (page === 'members') { app.innerHTML = renderMembers(); wireSearch(); }
      else if (page === 'results') {
        var r = renderResults();
        if (typeof r === 'string') app.innerHTML = r;
        else { app.innerHTML = r.html; wireResults(r.years); }
      }
    }).catch(function () { fail(T.loadError); });
  }

  window.CLUB.start = start;
})();
