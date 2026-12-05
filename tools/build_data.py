#!/usr/bin/env python3
"""Dựng data/kenh.json từ các tệp CSV vidIQ trong data/nguon/.
Chạy: python3 tools/build_data.py   (không cần thư viện ngoài)
Chủ đề gắn bằng từ khoá trên TIÊU ĐỀ (sơ bộ, chưa nghe nội dung)."""
import csv, json, re, sys, unicodedata, collections, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'data' / 'nguon'
FULL = SRC / 'truongdung-conduonggiacngo.csv'                       # 1.076 clip, 14/04/2025 → 28/11/2026
NEW = SRC / 'truongdung-conduonggiacngo_moi-nhat_2026-12-05.csv'     # 84 clip mới nhất, lấy 05/12/2026 16:30
FETCHED = '2026-12-05 16:30 (giờ VN)'

def fold(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')

# Thứ tự quan trọng: chủ đề đầu tiên khớp được chọn.
TOPICS = [
  ('am-nhac', 'Âm nhạc, thiền ca, MV', r'mvmusic|karaoke|thien khuc|thien ca|album|truong ca|ca khuc|\bmv\b|trailer|u me ca|mantra'),
  ('hoi-dap', 'Hỏi đáp với khán giả', r'q ?& ?a|q&q|hoi dap|tra loi anh chi|anh chi hoi|giai dap|thac mac|chia se cung anh chi|thao luan cung anh chi|tra loi va thao luan'),
  ('canh-bao', 'Cảnh báo lừa đảo, đa cấp, mê tín', r'lua|da cap|quyen gop|bua chu|me tin|di doan|hang gia|thue|\bsam\b|sam ngoc linh|sam nui|bay ngheo|dao lua|he sinh thai|vu an|bo luat|\blhs\b|tu thien|kinh doanh niem tin|tam linh ngoai lai|phoi ngau'),
  ('binh-luan', 'Bình luận vụ việc, nhân vật trên mạng', r'minh tue|ma de|gia tu|\bbau\b|doan van|le kha giap|\bgiap\b|du dop|don dop|\bdop\b|phap hoa|hop bao|lat mat|muon dao|drama|chan wang|thay mo|khay mo|\bmo\b|idol|youtuber|tien si|giang thuong|bao dop|thim bao|bao con|an chan|an va|dao duc nguoi xuat gia|tam thu'),
  ('phat-phap', 'Phật pháp, đạo đức, tu tập', r'dao duc|chanh phap|thien dinh|tham thien|yeu phap|mat truyen|nhu y tuc|ton gia|ba la mat|nhan qua|giac ngo|tinh do|duc phat|dao phat|phat giao|phat dan|xuat gia|niem phat|bo tat|rinpoche|lat ma|tich duc|noi tai thi|nhiep tru tam|tu bi|tri tue|vu lan|an cha nghia me|hanh ton su|hanh phat|lam ty ni|bodh|both gaya|cung duong'),
  ('doi-song', 'Hành trình, đời sống, sự kiện', r'\btet\b|da nang|offroad|gia lai|quang ng|tay nguyen|mang den|lam dong|gap nhau|xin chao|coffee|ca phe|hau truong|nam moi|cong vien|doan vien|chuyen bay|qui nhon|tuy hoa|hanh trinh|chuc mung|quoc khanh|doan ngo|le an vui'),
]
def topic(title):
    t = fold(re.sub(r'#\S+', ' ', title))   # bỏ hashtag: chỉ xét lời tiêu đề
    for key, _, pat in TOPICS:
        if re.search(pat, t):
            return key
    return 'khac'

def hms(s):
    p = [int(x) for x in s.split(':')]
    while len(p) < 3: p.insert(0, 0)
    return p[0]*3600 + p[1]*60 + p[2]

def vid(link): return link.rstrip('/').rsplit('/', 1)[-1].split('?')[0]

clips = {}
for r in csv.DictReader(open(FULL, encoding='utf-8-sig')):
    v = vid(r['Link'])
    clips[v] = dict(id=v, t=r['Tiêu đề'].strip(), d=r['Ngày đăng'], s=int(r['Thời lượng (giây)'] or 0),
                    v=int(r['Lượt xem'] or 0), l=int(r['Lượt thích'] or 0), k=None)
for r in csv.DictReader(open(NEW, encoding='utf-8-sig')):
    v = vid(r['Link'])
    c = clips.setdefault(v, dict(id=v, t=r['Tiêu đề'].strip(), d=r['Ngày đăng (giờ VN)'][:10], s=hms(r['Thời lượng']), v=0, l=None, k=None))
    c['v'] = max(c['v'], int(r['Lượt xem'] or 0))   # số mới hơn
    c['k'] = r['Loại']                                  # Live / Video / Short
for c in clips.values():
    if not c['k']:
        c['k'] = 'Short' if c['s'] <= 180 else ('Live' if c['s'] >= 1800 else 'Video')
        c['kGuess'] = True
    c['c'] = topic(c['t'])

SERIES = [
  ('muon-dao', 'Mượn đạo – tạo tiền', r'muon dao'),
  ('dao-duc-nxg', 'Đạo đức người xuất gia', r'dao duc (nguoi xuat gia|nxg)'),
  ('mat-truyen', 'Mật truyền – tham thiền – yếu pháp', r'mat truyen'),
  ('lat-mat', 'Lật mặt', r'lat mat'),
  ('phoi-ngau', 'Phối ngẫu tâm linh', r'phoi ngau'),
  ('sam', 'Sâm Ngọc Linh', r'\bsam\b|sam ngoc linh|sam nui'),
  ('dao-lua', 'Đào lửa', r'dao lua'),
]
for c in clips.values():
    t = fold(c['t'])
    c['sr'] = next((k for k, _, p in SERIES if re.search(p, t)), None)
L = sorted(clips.values(), key=lambda c: c['d'], reverse=True)
months = collections.OrderedDict()
for c in sorted(L, key=lambda c: c['d']):
    m = months.setdefault(c['d'][:7], dict(m=c['d'][:7], n=0, v=0, h=0.0))
    m['n'] += 1; m['v'] += c['v']; m['h'] += c['s']/3600
for m in months.values(): m['h'] = round(m['h'], 1)
cnt = collections.Counter(c['c'] for c in L)
names = dict((k, n) for k, n, _ in TOPICS); names['khac'] = 'Khác, chưa xếp'
topics = [dict(key=k, name=names[k], n=cnt[k], v=sum(c['v'] for c in L if c['c']==k)) for k in list(names) if cnt[k]]
out = dict(
  channel=dict(name='Trương Dũng - Con đường giác ngộ', handle='@truongdung-conduonggiacngo', url='https://www.youtube.com/@truongdung-conduonggiacngo'),
  source=dict(tool='vidIQ (xuất CSV)', fetched=FETCHED,
              files=[FULL.name + ' (1.076 clip đăng 14/04/2025 – 28/11/2026, không gồm Shorts)', NEW.name + ' (84 clip mới nhất, có cột Loại)'],
              note='Lượt xem là con số tại thời điểm lấy; clip có trong cả hai tệp lấy số mới hơn. Loại clip của tệp cũ suy theo thời lượng. Chủ đề gắn tự động theo từ khoá trong tiêu đề, chỉ là sơ bộ.'),
  totals=dict(clips=len(L), views=sum(c['v'] for c in L), hours=round(sum(c['s'] for c in L)/3600),
              first=min(c['d'] for c in L), last=max(c['d'] for c in L),
              over1h=sum(1 for c in L if c['s'] >= 3600)),
  months=list(months.values()), topics=topics,
  series=[dict(key=k, name=n, n=sum(1 for c in L if c['sr']==k)) for k, n, _ in SERIES], clips=L)
(ROOT / 'data' / 'kenh.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(L), 'clip;', dict(cnt))
