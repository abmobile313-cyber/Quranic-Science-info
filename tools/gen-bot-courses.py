# Builds bot/courses.json (read by the WhatsApp bot) from the site-data in index.html. Run after changing courses/fees:  python3 tools/gen-bot-courses.py
import re, json
s = open('index.html', encoding='utf-8').read()
d = json.loads(re.search(r'<script id="site-data" type="application/json">(.*?)</script>', s, re.S).group(1))
KEY = {"All-in-One Creator Course": ("all-in-one-creator-course", "aio", "All-in-One Creator"), "Tajweed + Arabic Combo": ("tajweed-arabic-combo", "tac", "Tajweed + Arabic Combo"),
 "AI Masterclass": ("ai-masterclass", "aim", "AI Masterclass"), "Video Editing Course": ("video-editing-course", "ved", "Video Editing"),
 "AI Film, Ads & Video Editing": ("ai-film-ads-video-editing", "afa", "AI Film, Ads & Editing"), "Content Creation: Zero to Pro": ("content-creation-zero-to-pro", "ccp", "Content Creation"),
 "Tajweed Class": ("tajweed-class", "taj", "Tajweed Class"), "Arabic Speaking Class": ("arabic-speaking-class", "arb", "Arabic Speaking")}
out = []
for c in d['learn']['courses']:
    k = KEY.get(c['name'])
    det = {x['label']: x['value'] for x in c.get('details', [])}
    fee, disc = int(c.get('fee') or 0), int(c.get('discount') or 0)
    net = round(fee * (100 - disc) / 100) if fee else 0
    out.append({"key": k[0] if k else re.sub(r'[^a-z0-9]+', '-', c['name'].lower()).strip('-'), "img": k[1] if k else "general", "short": k[2] if k else "Web & App Design",
      "name": c['name'], "soon": c.get('status') != 'Enrolling', "desc": c.get('description', ''), "fee": fee, "disc": disc, "net": net, "usd": c.get('usd') or 0,
      "pay": c.get('payLink') or '', "payIntl": c.get('payLinkIntl') or '', "ribbon": c.get('ribbon') or '',
      "details": {k2: v for k2, v in det.items() if k2 in ("Level", "Duration", "Format", "First class", "Lessons open", "Timings", "Includes", "You learn", "Job placement", "Taught by", "Access", "Offer")}})
json.dump({"batch": d['learn']['batch'], "courses": out}, open('bot/courses.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'courses')
