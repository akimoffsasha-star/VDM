# Ops-Reporting

Система оперативної звітності морського та внутрішнього водного транспорту  
**КП «МПРС»** і **ДП «АМПУ»** (Міністерство з відновлення, інфраструктури та транспорту України / ДМВВТ).

| Репозиторій | URL |
|-------------|-----|
| Основний | [miwt-dmvvt-ua/Ops-Reporting](https://github.com/miwt-dmvvt-ua/Ops-Reporting) |
| Робоча гілка / Pages | [miwt-dmvvt-ua/Ops-Reporting_2](https://github.com/miwt-dmvvt-ua/Ops-Reporting_2) · [Pages](https://miwt-dmvvt-ua.github.io/Ops-Reporting_2/) |

Детальна інструкція для користувачів: **[USER_GUIDE.md](./USER_GUIDE.md)**.

## Можливості

| Модуль | Опис |
|--------|------|
| **Парольний вхід** | Адмін: будь-яке число **2101–2110**; паролі підприємств — в адмінці |
| **Парсинг PDF/DOCX** | Добові МПРС, бюлетені АМПУ, **льодові Л-1 / Л-2 / …** |
| **Календар** | Відкривається на **поточний місяць і сьогодні** (Europe/Kyiv) |
| **Дашборди** | KPI АМПУ / МПРС; вкладка **❄ Льодова обстановка** |
| **Алерти** | Закриті канали; індикатор щоденного Л-1 |
| **Аналітика льоду** | Тренди заторів, вплив вітру, прогноз погоди по портах (Open-Meteo) |
| **Карта шляхів** | GIS: Суліна, Бистре, БДЛК/ХМК, морський коридор |
| **Outlook → Supabase** | `ops_outlook_sync.py` (у т.ч. `o.akimov@mtu.gov.ua`) |
| **Supabase** | Схема `ops_reporting`, RPC `save_operational_report` |

## Швидкий старт (GitHub Pages)

1. У корінь гілки `main` покладіть `index.html`, теки `css/` і `js/`, `.nojekyll`, `README.md`, `USER_GUIDE.md`.
2. **Settings → Pages → Deploy from a branch** → `main` / `(root)`.
3. Відкрийте URL Pages; потрібен доступ до CDN (React, Tailwind, Supabase, Leaflet).

**Вхід адміністратора:** пароль — одне з чисел **`2101` … `2110`** (крок 1).  
Старий пароль `46amimop` **не діє**.

## Supabase

1. Проєкт у [Supabase](https://supabase.com).
2. **SQL Editor** → виконайте `schema.sql` (або `Ops-Reporting V2.sql` за потреби).
3. Якщо Л-1 і звичайний АМПУ мають збігатися за датою/часом (обидва о 06:00) — **обов’язково** виконайте:

```sql
-- файл FIX_ICE_AMPU_SLOT.sql
DROP INDEX IF EXISTS ops_reporting.uq_ops_rep_slot;
-- далі два partial unique index (std / ice) — див. FIX_ICE_AMPU_SLOT.sql
```

4. Вкладка **Адміністрування** у вебзастосунку: URL + anon/publishable key → «Підключити та синхронізувати».

Ключі можуть бути вже прошиті в `index.html` — за потреби замініть.

## Синхронізація з Outlook (Windows)

```powershell
pip install -r requirements.txt
$env:OPS_SUPABASE_KEY = "service_role_або_anon_key"

python ops_outlook_sync.py --once
python ops_outlook_sync.py --interval 300
```

- Вкладення PDF/DOC/DOCX з адрес `mail_ingest_sources` (схема додає `o.akimov@mtu.gov.ua`).
- Дублікати: SHA-256 файлу та унікальні слоти звітності (окремо для льоду й звичайних бюлетенів після `FIX_ICE_AMPU_SLOT.sql`).
- Повний розбір льодових сегментів — через веб-UI (`parseIceBulletin`).

## Структура репозиторію

```text
.
├── index.html                 # SPA-оболонка (розмітка + підключення)
├── css/
│   ├── base.css               # дизайн-система PortSecurity: токени, навбар, вкладки, таблиці, форми
│   ├── dashboard.css          # KPI-картки, мапа, графіки
│   ├── themes.css             # light / dark
│   └── print.css              # друк A4 landscape
├── js/app.js                  # застосунок (React без збірки)
├── tests/structure.test.js    # npm test
├── .nojekyll
├── README.md · USER_GUIDE.md · CHANGELOG.md
├── FIX_ICE_AMPU_SLOT.sql      # Л-1 і АМПУ в один час (06:00)
├── FIX_STALE_ICE_REPORTS.sql  # За потреби очищення «кривих» Л-
├── schema.sql / Ops-Reporting V2.sql
├── ops_outlook_sync.py
├── requirements.txt
└── apply_patches.py
```

Локальний запуск: `npm start` (або будь-який статичний сервер). Відкриття `index.html` через `file://` також працює.
