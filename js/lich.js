// Dải lịch trên đầu trang: ngày dương lịch, âm lịch (giờ Việt Nam, UTC+7), biểu tượng tuần trăng,
// và số ngày tới các ngày lễ Phật giáo, Tết gần nhất. Tính âm lịch theo thuật toán của Hồ Ngọc Đức.
// hau_ky.py chép vào js/ và gắn vào các trang có <header class="dau">.
(function () {
  var PI = Math.PI, TZ = 7, INT = Math.floor;
  function jdFromDate(d, m, y) {
    var a = INT((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    var jd = d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - INT(yy / 100) + INT(yy / 400) - 32045;
    if (jd < 2299161) jd = d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    var a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    var d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function newMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr));
    C1 = C1 + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - dt;
  }
  function sunLong(jdn) {
    var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr; L = L - PI * 2 * INT(L / (PI * 2)); return L;
  }
  function getNewMoonDay(k) { return INT(newMoon(k) + 0.5 + TZ / 24); }
  function getSunLongitude(d) { return INT(sunLong(d - 0.5 - TZ / 24) / PI * 6); }
  function getLunarMonth11(yy) {
    var off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = getNewMoonDay(k);
    if (getSunLongitude(nm) >= 9) nm = getNewMoonDay(k - 1); return nm;
  }
  function getLeapMonthOffset(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = getSunLongitude(getNewMoonDay(k + i));
    do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i)); } while (arc != last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy) {
    var dayNumber = jdFromDate(dd, mm, yy), k = INT((dayNumber - 2415021.076998695) / 29.530588853), monthStart = getNewMoonDay(k + 1);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k);
    var a11 = getLunarMonth11(yy), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1); } else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1); }
    var lunarDay = dayNumber - monthStart + 1, diff = INT((monthStart - a11) / 29), lunarLeap = 0, lunarMonth = diff + 11;
    if (b11 - a11 > 365) { var leapMonthDiff = getLeapMonthOffset(a11); if (diff >= leapMonthDiff) { lunarMonth = diff + 10; if (diff == leapMonthDiff) lunarLeap = 1; } }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return [lunarDay, lunarMonth, lunarYear, lunarLeap];
  }
  function lunar2solarJd(ld, lm, ly, leap) {
    var a11, b11;
    if (lm < 11) { a11 = getLunarMonth11(ly - 1); b11 = getLunarMonth11(ly); } else { a11 = getLunarMonth11(ly); b11 = getLunarMonth11(ly + 1); }
    var k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853), off = lm - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) { var lo = getLeapMonthOffset(a11), lmn = lo - 2; if (lmn < 0) lmn += 12; if (leap && lm != lmn) return null; if (leap || off >= lo) off += 1; }
    return getNewMoonDay(k + off) + ld - 1;
  }
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  // ngày lễ theo âm lịch (tháng, ngày, tên)
  var LE = [[1, 1, 'Tết Nguyên đán'], [1, 15, 'Rằm tháng Giêng'], [2, 8, 'Ngày Đức Phật xuất gia'], [2, 15, 'Ngày Đức Phật nhập Niết-bàn'],
    [2, 19, 'Vía Bồ-tát Quán Thế Âm'], [4, 15, 'Lễ Phật đản'], [7, 15, 'Lễ Vu Lan'], [10, 15, 'Rằm tháng Mười'],
    [11, 17, 'Vía Đức Phật A-di-đà'], [12, 8, 'Ngày Đức Phật thành đạo']];
  function trang(ngay) { // tuần trăng theo ngày âm lịch (gần đúng ±1 ngày)
    if (ngay <= 1 || ngay >= 30) return ['moi', 'Trăng non (mùng 1)'];
    if (ngay <= 6) return ['liem-dau', 'Trăng lưỡi liềm đầu tháng'];
    if (ngay <= 9) return ['ban-dau', 'Trăng thượng huyền'];
    if (ngay <= 13) return ['khuyet-dau', 'Trăng sắp tròn'];
    if (ngay <= 16) return ['tron', 'Trăng tròn (rằm)'];
    if (ngay <= 20) return ['khuyet-cuoi', 'Trăng bắt đầu khuyết'];
    if (ngay <= 23) return ['ban-cuoi', 'Trăng hạ huyền'];
    return ['liem-cuoi', 'Trăng lưỡi liềm cuối tháng'];
  }
  function hinhTrang(ngay) { // vẽ mặt trăng bằng SVG: phần sáng theo tuổi trăng
    var p = ((ngay - 1) / 29.53) % 1, r = 9, sang = '#F2E2A6', toi = '#3E4A40';
    var c = Math.cos(p * 2 * PI), rx = Math.abs(c) * r, phai = p < 0.5; // nửa tháng đầu sáng bên phải
    var vien = phai ? 1 : 0, cong = c > 0 ? (phai ? 0 : 1) : (phai ? 1 : 0);
    var d = 'M10 1 A' + r + ' ' + r + ' 0 0 ' + vien + ' 10 19 A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + cong + ' 10 1Z';
    return '<svg class="lich-trang" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="' + toi + '"/><path d="' + d + '" fill="' + sang + '"/></svg>';
  }
  function dung() {
    var dau = document.querySelector('header.dau'); if (!dau || document.getElementById('lich-dau')) return;
    var vn = new Date(Date.now() + (TZ * 60 + new Date().getTimezoneOffset()) * 60000); // giờ Việt Nam
    var d = vn.getDate(), m = vn.getMonth() + 1, y = vn.getFullYear(), jd = jdFromDate(d, m, y);
    var al = solar2lunar(d, m, y), tt = trang(al[0]);
    var nam = CAN[(al[2] + 6) % 10] + ' ' + CHI[(al[2] + 8) % 12];
    var ngayAm = (al[0] <= 10 ? 'Mùng ' + al[0] : al[0] === 15 ? 'Rằm' : 'Ngày ' + al[0]) + ' tháng ' + (al[1] === 1 ? 'Giêng' : al[1] === 12 ? 'Chạp' : al[1]) + (al[3] ? ' (nhuận)' : '') + ' năm ' + nam;
    var sap = [];
    [al[2], al[2] + 1].forEach(function (ny) {
      LE.forEach(function (l) { var j = lunar2solarJd(l[1], l[0], ny, 0); if (j !== null && j >= jd) sap.push([j - jd, l[2], j]); });
    });
    // Tết dương lịch
    sap.push([jdFromDate(1, 1, y + 1) - jd, 'Tết Dương lịch', jdFromDate(1, 1, y + 1)]);
    sap.sort(function (a, b) { return a[0] - b[0]; });
    var r = sap.slice(0, 3).map(function (s) {
      var dd = jdToDate(s[2]), ngay = ('0' + dd[0]).slice(-2) + '/' + ('0' + dd[1]).slice(-2);
      return '<span class="lich-le">' + (s[0] === 0 ? '<b>Hôm nay</b> ' + s[1] : s[1] + ' <span class="lich-nho">(' + ngay + ')</span>: còn <b>' + s[0] + '</b> ngày') + '</span>';
    }).join('');
    var el = document.createElement('div'); el.id = 'lich-dau'; el.className = 'lich-dau';
    el.innerHTML = '<div class="wrap lich-wrap"><span class="lich-hom" title="' + tt[1] + '">' + hinhTrang(al[0]) +
      '<span><b>' + THU[vn.getDay()] + ', ' + ('0' + d).slice(-2) + '/' + ('0' + m).slice(-2) + '/' + y + '</b> · Âm lịch: ' + ngayAm +
      ' <span class="lich-nho">· ' + tt[1] + '</span></span></span><span class="lich-sap">' + r + '</span></div>';
    var css = document.createElement('style');
    css.textContent = '.lich-dau{background:#1F3A28;color:#E8EFE6;font:13px/1.45 "Be Vietnam Pro",system-ui,sans-serif}' +
      '.lich-dau .lich-wrap{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;justify-content:space-between;padding-top:6px;padding-bottom:6px}' +
      '.lich-dau b{color:#fff;font-weight:600}.lich-hom{display:inline-flex;align-items:center;gap:8px}.lich-trang{flex:none}' +
      '.lich-sap{display:flex;flex-wrap:wrap;gap:2px 14px}.lich-le{white-space:nowrap}.lich-nho{color:#B9C8B8}' +
      '@media (max-width:700px){.lich-dau{font-size:12px}.lich-sap .lich-le:nth-child(n+2){display:none}.lich-hom .lich-nho{display:none}}' +
      '@media print{.lich-dau{display:none}}';
    document.head.appendChild(css);
    dau.parentNode.insertBefore(el, dau);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dung); else dung();
})();
