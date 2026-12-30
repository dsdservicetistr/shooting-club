// ข้อมูลตัวอย่าง ใช้เมื่อยังไม่ได้ตั้ง API_URL หรือเปิดหน้าเว็บด้วย ?demo=1
function PH(t) { // ภาพตัวอย่างสร้างเอง (ใช้เมื่อเปิดโหมด demo)
  return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#b8c2bc"/><circle cx="400" cy="300" r="120" fill="none" stroke="#fff" stroke-width="14"/><text x="400" y="520" font-size="44" text-anchor="middle" fill="#2b3a35" font-family="sans-serif">' + t + '</text></svg>');
}
window.CLUB_DEMO = {
  config: {
    club_name: 'ชมรมยิงปืน วว.',
    founded_year: '',
    slogan_formal: 'วินัย ความแม่นยำ ความปลอดภัย',
    slogan_casual: 'มายิงกัน สะใจแน่!',
    logo: '',
    contact_phone: '02-577-9000 ต่อ 9356',
    contact_name: 'ประธานชมรม',
    venue: '',
    video_show: '1',
    video_url: 'https://youtu.be/dQw4w9WgXcQ',
    video_id: 'dQw4w9WgXcQ',
    video_title: '',
    highlights_limit: '6',
    group_photos: '3',
    apply_note: 'เปิดรับสมัครสมาชิกใหม่ ปี 2570 (ข้อความตัวอย่าง)',
    apply_url: '',
    apply_label: ''
  },
  members: [
    { id: 'M001', full_name: 'ประธานผู้ก่อตั้ง ตัวอย่าง', first_name: 'ประธานผู้ก่อตั้ง', last_name: 'ตัวอย่าง', photo: '', role: 'ประธานผู้ก่อตั้ง', tagline: 'คำโปรยของประธานผู้ก่อตั้ง' },
    { id: 'M002', full_name: 'ประธานปัจจุบัน ตัวอย่าง', first_name: 'ประธานปัจจุบัน', last_name: 'ตัวอย่าง', photo: '', role: 'ประธานปัจจุบัน', tagline: 'คำโปรยของประธานปัจจุบัน' },
    { id: 'M003', full_name: 'รองประธาน ตัวอย่าง', first_name: 'รองประธาน', last_name: 'ตัวอย่าง', photo: '', role: 'รองประธาน', tagline: 'คำโปรยของรองประธาน' },
    { id: 'M004', full_name: 'เหรัญญิก ตัวอย่าง', first_name: 'เหรัญญิก', last_name: 'ตัวอย่าง', photo: '', role: 'เหรัญญิก' },
    { id: 'M005', full_name: 'สมาชิก ตัวอย่างหนึ่ง', photo: '', role: '' },
    { id: 'M006', full_name: 'นายสมาชิก ตัวอย่างสอง', photo: '', role: '' }
  ],
  competitions: [
    { id: 'C001', year: 2568, name: 'การแข่งขันตัวอย่าง ครั้งที่ 1', venue: 'สนามตัวอย่าง', date: '2025-06-15', category: 'ปืนสั้น', summary: 'สรุปผลสั้น ๆ ของการแข่งขัน' },
    { id: 'C002', year: 2569, name: 'การแข่งขันตัวอย่าง ครั้งที่ 2', venue: 'สนามตัวอย่าง', date: '2026-06-14', category: 'ปืนสั้น', summary: 'สรุปผลสั้น ๆ ของการแข่งขัน' }
  ],
  results: [
    { id: 'R001', competition_id: 'C001', member_name: 'สมาชิกตัวอย่าง หนึ่ง', rank: 1, score: 95, award: 'ชนะเลิศ' },
    { id: 'R002', competition_id: 'C001', member_name: 'สมาชิกตัวอย่าง สอง', rank: 2, score: 90, award: 'รองชนะเลิศ' },
    { id: 'R003', competition_id: 'C002', member_name: 'สมาชิกตัวอย่าง สอง', rank: 1, score: 97, award: 'ชนะเลิศ' }
  ],
  gallery: [
    { id: 'G001', year: 2568, type: 'video', thumb: '', full: '', youtube: 'dQw4w9WgXcQ', caption: 'อบรมการใช้งานและความปลอดภัย' },
    { id: 'G002', year: 2568, type: 'video', thumb: '', full: '', youtube: 'aqz-KE-bpKQ', caption: 'สอนสมาชิกใหม่ลองยิง' },
    { id: 'G003', year: 2569, type: 'video', thumb: '', full: '', youtube: 'jNQXAC9IVRw', caption: 'ทดลองยิงด้วยความปลอดภัย' }
  ],
  awards: [
    { id: 'A001', member_id: 'M002', title: 'ชนะเลิศ การแข่งขันตัวอย่าง', venue: 'สนามตัวอย่าง', date: '2026-06-14', score: 97, photo: PH('รูปรางวัล') },
    { id: 'A002', member_id: 'M002', title: 'รองชนะเลิศ การแข่งขันตัวอย่าง', venue: 'สนามตัวอย่าง', date: '2025-06-15', score: 92, photo: '' }
  ],
  highlights: [1, 2, 3, 4, 5, 6, 7].map(function (n) {
    return { id: 'H' + n, caption: n === 1 ? 'คำบรรยายภาพตัวอย่าง' : '', thumb: PH('กิจกรรม ' + n), full: PH('กิจกรรม ' + n) };
  })
};
