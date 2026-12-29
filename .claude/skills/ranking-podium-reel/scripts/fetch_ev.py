"""Take a reproducible USD snapshot for a verified set of EV makers."""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

from bs4 import BeautifulSoup
from PIL import Image

SOURCE = "https://companiesmarketcap.com/electric-vehicles/largest-ev-companies-by-market-cap/"
PROFILES = {
    "TSLA": ("Model Y", "https://www.tesla.com/modely", "#ff776e"),
    "002594.SZ": ("SEAL", "https://www.byd.com/en-th/car/seal", "#7bb5ff"),
    "XIACF": ("SU7", "https://ir.mi.com/system/files-encrypted/nasdaq_kms/assets/2026/04/28/5-29-08/Xiaomi%202025%20AR_EN.pdf#page=17", "#ffb269"),
    "RIVN": ("R1T", "https://rivian.com/configurations/builder/r1t", "#ffc667"),
    "LI": ("Li L9", "https://ir.lixiang.com/news-releases/news-release-details/li-auto-inc-launches-all-new-li-l9-pioneering-embodied-ai", "#9dd5b4"),
    "XPEV": ("G6", "https://www.xpeng.com/pressroom/news/019762f4239996d25db58a02820b01b5", "#82e8d2"),
}
COUNTRIES = {"us": "สหรัฐอเมริกา", "cn": "จีน", "vn": "เวียดนาม", "in": "อินเดีย",
             "se": "สวีเดน", "ca": "แคนาดา", "jp": "ญี่ปุ่น", "kr": "เกาหลีใต้"}
MONTHS = "ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.".split()


def download(url, limit):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; RankingPodium/1.0)"})
    with urlopen(request, timeout=20) as stream:
        data = stream.read(limit + 1)
    if len(data) > limit:
        raise ValueError("Download exceeded limit")
    return data


def save_image(task):
    url, dest = task
    try:
        raw = download(url, 400_000)
        from io import BytesIO
        with Image.open(BytesIO(raw)) as picture:
            picture.thumbnail((360, 360))
            picture.convert("RGBA").save(dest)
        return True
    except (OSError, ValueError):
        return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("--tickers", default=",".join(PROFILES))
    args = parser.parse_args()
    tickers = {s.strip().upper() for s in args.tickers.split(",") if s.strip()}
    if not 2 <= len(tickers) <= 12:
        parser.error("Provide 2–12 listed tickers")
    folder = args.folder
    (folder / "media").mkdir(parents=True, exist_ok=True)
    raw = download(SOURCE, 4_000_000)
    soup = BeautifulSoup(raw, "html.parser")
    now = datetime.now(timezone.utc)
    local = now.astimezone(ZoneInfo("Asia/Bangkok"))
    rows, downloads = [], {}
    for tr in soup.select("tr"):
        label = tr.select_one(".company-name")
        symbol = tr.select_one(".company-code")
        if label is None or symbol is None:
            continue
        for nested in symbol.select(".rank"):
            nested.decompose()
        ticker = symbol.get_text(strip=True)
        if ticker not in tickers:
            continue
        cells = tr.find_all("td", recursive=False)
        value = int(cells[3]["data-sort"])
        if value <= 0 or "$" not in cells[3].get_text():
            raise ValueError(f"Unexpected market cap for {ticker}")
        market_rank = int(tr.select_one(".rank-td")["data-sort"])
        flag = [chr(ord(c) - 0x1F1E6 + ord("a")) for c in cells[-1].get_text()
                if 0x1F1E6 <= ord(c) <= 0x1F1FF]
        if len(flag) != 2:
            raise ValueError(f"Country unavailable for {ticker}")
        country = "".join(flag)
        item = {
            "name": label.get_text(strip=True), "ticker": ticker, "value": value,
            "country": COUNTRIES.get(country, cells[-1].get_text(" ", strip=True)),
            "country_code": country, "source_rank": market_rank,
            "source": urljoin(SOURCE, tr.select_one(".name-td a")["href"]),
            "color": "#82e8d2",
        }
        if ticker in PROFILES:
            item["detail"], item["detail_source"], item["color"] = PROFILES[ticker]
        logo = tr.select_one(".company-logo")["src"]
        if logo.startswith("/img/company-logos/"):
            larger = logo.replace("/64/", "/256/")
            downloads[(ticker, "image")] = (urljoin(SOURCE, larger), folder / "media" / f"logo-{ticker}.png")
            item["image_source"] = urljoin(SOURCE, larger)
            item["image_fallback"] = urljoin(SOURCE, logo)
        if len(country) == 2 and country.isascii() and country.isalpha():
            downloads[(ticker, "flag")] = (f"https://flagcdn.com/w160/{country}.png", folder / "media" / f"flag-{ticker}.png")
        rows.append(item)
    missing = tickers - {item["ticker"] for item in rows}
    if missing:
        raise ValueError(f"Market data unavailable for {', '.join(sorted(missing))}")
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = dict(zip(downloads, pool.map(save_image, downloads.values())))
    for item in rows:
        for kind in ("image", "flag"):
            key = (item["ticker"], kind)
            if key not in downloads:
                continue
            url, dest = downloads[key]
            ok = results[key]
            if not ok and kind == "image":
                url = item["image_fallback"]
                ok = save_image((url, dest))
            if ok:
                item[kind] = dest.relative_to(folder).as_posix()
                item[f"{kind}_source"] = url
            elif kind == "image":
                item.pop("image_source", None)
        item.pop("image_fallback", None)
    data = {
        "title": "มูลค่าค่ายรถไฟฟ้า", "eyebrow": "ตลาดหุ้นโลก / ยานยนต์ไฟฟ้า",
        "scope": f"{len(rows)} บริษัทจดทะเบียนที่คัดมาเปรียบเทียบ",
        "metric": "มูลค่าหลักทรัพย์ตามราคาตลาด", "unit": "พันล้านดอลลาร์สหรัฐ",
        "as_of": f"{local.day} {MONTHS[local.month-1]} {local.year+543}",
        "retrieved_at": now.isoformat(), "source_label": "CompaniesMarketCap",
        "source_url": SOURCE, "mode": "ranking", "scale": "log", "divisor": 1_000_000_000,
        "items": sorted(rows, key=lambda row: -row["value"]),
    }
    (folder / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    for item in data["items"]:
        print(item["ticker"], item["value"], item["country"], "logo" if "image" in item else "text", flush=True)


if __name__ == "__main__":
    main()
