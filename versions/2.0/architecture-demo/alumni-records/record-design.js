'use strict';

// Shared artwork keeps each subject's cover, spine and centre label consistent.
const recordDesigns = [
  { title: 'Physics', bg: '#efeee5', ink: '#191919', accent: '#df8158', serif: true, lines: ['Physics &', 'Basic Sciences'] },
  { title: 'Space', bg: '#222222', ink: '#efeee8', accent: '#e28b58', lines: ['Aerospace &', 'Defense'] },
  { title: 'Design', bg: '#faf9f5', ink: '#191919', accent: '#e78242', serif: true, lines: ['Architecture &', 'Civil Engineering'] },
  { title: 'Tech', bg: '#007dc7', ink: '#ffffff', accent: '#ffcc26', lines: ['Electronics &', 'Computing'] },
  { title: 'Materials', bg: '#ffdb19', ink: '#111111', accent: '#f7f4e8', weight: 700, lines: ['Materials &', 'Environment'] },
  { title: 'Health', bg: '#edf5f8', ink: '#15191b', accent: '#e77750', lines: ['Medicine &', 'Biomedical', 'Engineering'] },
  { title: 'Education', bg: '#df805f', ink: '#181716', accent: '#f6eee0', serif: true, lines: ['Education'] },
  { title: 'Arts', bg: '#91191f', ink: '#fff3df', accent: '#e88a52', serif: true, lines: ['Humanities', '& Arts'] },
  { title: 'Business', bg: '#faf9f5', ink: '#191919', accent: '#087dcc', lines: ['Economics', '& Business'] },
];

function recordFont(design, size, weight = design.weight || 400) {
  return `${weight} ${size}px ${design.serif ? '"Times New Roman", Georgia, serif' : '"Helvetica Neue", Helvetica, Arial, sans-serif'}`;
}

function paintSubjectIcon(ctx, id, x, y, size) {
  const d = recordDesigns[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.fillStyle = d.ink;
  ctx.strokeStyle = d.ink;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const circle = (cx, cy, r, fill) => {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } else ctx.stroke();
  };
  const path = points => {
    ctx.beginPath(); points.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
  };
  if (id === 0) {
    ctx.save(); ctx.translate(49, 52); ctx.rotate(.52);
    ctx.fillStyle = d.accent; ctx.beginPath(); ctx.ellipse(0, 0, 28, 43, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-25, 33); ctx.bezierCurveTo(18, 12, -19, -18, 22, -38); ctx.stroke();
    circle(22, -38, 5, d.ink); ctx.restore();
  } else if (id === 1) {
    circle(66, 72, 18, d.accent);
    ctx.beginPath(); ctx.ellipse(47, 55, 36, 14, -.8, .1, Math.PI * 1.8); ctx.stroke();
    ctx.save(); ctx.translate(46, 28); ctx.rotate(.65);
    ctx.fillStyle = d.ink; ctx.beginPath(); ctx.moveTo(0, -24); ctx.quadraticCurveTo(15, -8, 10, 15);
    ctx.lineTo(17, 26); ctx.lineTo(4, 21); ctx.lineTo(0, 30); ctx.lineTo(-4, 21);
    ctx.lineTo(-17, 26); ctx.lineTo(-10, 15); ctx.quadraticCurveTo(-15, -8, 0, -24); ctx.fill();
    circle(0, -2, 4, d.bg); ctx.restore();
  } else if (id === 2) {
    ctx.fillStyle = d.accent;
    ctx.beginPath(); ctx.moveTo(12, 46); ctx.lineTo(48, 46); ctx.lineTo(48, 21); ctx.lineTo(72, 8);
    ctx.lineTo(88, 21); ctx.lineTo(88, 88); ctx.lineTo(12, 88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4a56b'; ctx.beginPath(); ctx.moveTo(72, 8); ctx.lineTo(88, 21); ctx.lineTo(88, 88); ctx.lineTo(72, 88); ctx.fill();
    path([[10, 42], [72, 29], [72, 88]]);
    for (const ax of [24, 43, 62]) {
      ctx.beginPath(); ctx.moveTo(ax, 87); ctx.lineTo(ax, 66); ctx.bezierCurveTo(ax, 54, ax + 12, 54, ax + 12, 66); ctx.lineTo(ax + 12, 87); ctx.stroke();
    }
    path([[5, 89], [95, 89]]);
  } else if (id === 3) {
    ctx.fillStyle = '#202425'; ctx.fillRect(25, 20, 50, 50);
    ctx.strokeRect(29, 24, 42, 42);
    for (let p = 30; p <= 70; p += 10) {
      path([[p, 12], [p, 20]]); path([[p, 70], [p, 78]]);
      path([[17, p - 5], [25, p - 5]]); path([[75, p - 5], [83, p - 5]]);
    }
    ctx.fillStyle = '#ffce20'; ctx.fillRect(30, 85, 15, 12);
    ctx.fillStyle = '#ee7959'; ctx.fillRect(53, 85, 15, 12);
  } else if (id === 4) {
    path([[50, 14], [17, 76]]); path([[50, 14], [50, 84]]); path([[50, 14], [83, 76]]);
    circle(50, 14, 12, d.ink);
    for (const [cx, cy] of [[17, 76], [50, 84], [83, 76]]) { circle(cx, cy, 10, '#faf7e8'); circle(cx, cy, 10); }
  } else if (id === 5) {
    for (const [color, reverse] of [[d.ink, false], [d.accent, true]]) {
      ctx.strokeStyle = color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(reverse ? 75 : 25, 8);
      ctx.bezierCurveTo(reverse ? 75 : 25, 45, reverse ? 25 : 75, 55, reverse ? 25 : 75, 92); ctx.stroke();
    }
    ctx.strokeStyle = d.ink; ctx.lineWidth = 2;
    for (let n = 0; n < 7; n++) {
      const py = 17 + n * 11, inset = Math.sin(n / 6 * Math.PI) * 19;
      path([[28 + inset, py], [72 - inset, py]]);
    }
  } else if (id === 6) {
    ctx.fillStyle = d.accent; ctx.beginPath(); ctx.moveTo(12, 32);
    ctx.quadraticCurveTo(33, 25, 50, 40); ctx.quadraticCurveTo(67, 25, 88, 32);
    ctx.lineTo(88, 85); ctx.quadraticCurveTo(67, 77, 50, 92); ctx.quadraticCurveTo(33, 77, 12, 85); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, 32); ctx.quadraticCurveTo(33, 25, 50, 40); ctx.quadraticCurveTo(67, 25, 88, 32); ctx.stroke();
    path([[50, 40], [50, 92]]); circle(50, 16, 6, d.ink);
  } else if (id === 7) {
    circle(35, 28, 23, d.ink);
    ctx.fillStyle = d.accent; ctx.beginPath(); ctx.ellipse(58, 65, 23, 36, .65, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = d.bg; path([[28, 93], [84, 37]]);
  } else {
    for (const [i, color] of ['#0986d7', '#e2684b', '#f2c431', '#379654'].entries()) {
      ctx.fillStyle = color; ctx.fillRect(12 + i * 21, 69 - i * 13, 13, 22 + i * 13);
    }
    ctx.beginPath(); ctx.moveTo(10, 52); ctx.bezierCurveTo(40, 47, 65, 29, 87, 8); ctx.stroke();
  }
  ctx.restore();
}

function paintRecordCover(ctx, id, number) {
  const d = recordDesigns[id];
  ctx.fillStyle = d.bg; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = d.ink;
  ctx.font = recordFont(d, 19); ctx.fillText('Southeast University', 30, 39);
  const titleSize = id === 5 ? 43 : id === 2 ? 46 : 52;
  ctx.font = recordFont(d, titleSize);
  d.lines.forEach((line, row) => ctx.fillText(line, 30, 100 + row * (titleSize * 1.04), 452));
  ctx.font = '17px "Microsoft YaHei", sans-serif';
  ctx.fillText(alumniFields[id][0], 32, 112 + d.lines.length * (titleSize * 1.04), 448);
  const iconSize = id === 5 ? 190 : 230;
  paintSubjectIcon(ctx, id, (512 - iconSize) / 2, 456 - iconSize, iconSize);
  ctx.fillStyle = d.ink; ctx.textAlign = 'center';
  ctx.font = '13px Georgia, serif'; ctx.fillText('ALUMNI RECORD ARCHIVE  ·  ' + number, 256, 489);
  ctx.textAlign = 'start';
}

function paintRecordSpine(ctx, id, number) {
  const d = recordDesigns[id];
  ctx.fillStyle = d.bg; ctx.fillRect(0, 0, 64, 512);
  ctx.fillStyle = d.ink; ctx.textAlign = 'center';
  ctx.font = '13px Georgia, serif'; ctx.fillText('SEU', 32, 32);
  ctx.save(); ctx.translate(20, 73); ctx.rotate(Math.PI / 2);
  ctx.textAlign = 'start'; ctx.font = recordFont(d, 35);
  ctx.fillText(d.title, 0, 0, 295); ctx.restore();
  paintSubjectIcon(ctx, id, 10, 390, 44);
  ctx.fillStyle = d.ink; ctx.font = '15px Georgia, serif';
  ctx.fillText(number, 32, 482); ctx.textAlign = 'start';
}
