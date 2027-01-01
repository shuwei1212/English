#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
公開英文教材處理流程（可重現、僅使用有明確授權的公開資料集）

來源與授權：
1. Tatoeba（https://tatoeba.org/downloads）
   - 英文與中文（cmn）句子：CC BY 2.0 FR；部分句子另有 CC0 標示，本流程一律以 CC BY 2.0 FR
     條件使用並保留每句作者（username）、Tatoeba id 與授權資訊。
   - 音訊授權由錄製者個別決定，與文字授權不同；本流程不下載、不使用任何音訊。
   - 中文翻譯為簡體中文（cmn），若環境有 opencc 則機械轉換為繁體並在輸出標示；
     CEFR/程度為本站依單字與長度估計，非原始資料提供。
2. Linguabase（https://github.com/michaeldouma/linguabase，HF: linguabase/linguabase）
   - vocabulary.core.tsv.gz：CC0 1.0，僅提供詞形、熟悉度分數與排名。
   - 中文翻譯、CEFR、音標與例句原始資料沒有提供；本流程只輸出候選詞清單並標示
     chinese/cefr/example 為待補（null），禁止假裝原始資料有提供。經人工編寫後才可入站。
3. WortUniversum：經查 GitHub 公開搜尋無可驗證授權與下載格式的資料集，不整合（見 sources.js）。
4. Wiktionary：dump 為 CC BY-SA / GFDL 雙授權且體積龐大、逐條署名複雜，本輪不整合、不抓取；
   未來若引入必須逐條保留作者與授權，並遵守 BY-SA 相同方式分享。

輸出：
- src/data/tatoebaSentences.js（手工審核後由 listening.js 整合）
- scripts/output/linguabase-candidates.json（候選詞，中文/CEFR 待補）

用法：
  python scripts/build-public-materials.py --linguabase
  python scripts/build-public-materials.py --tatoeba [--per-level 12]
"""

import argparse
import bz2
import gzip
import json
import os
import re
import sys
import tarfile
import urllib.request
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "scripts", ".cache")
OUT_DIR = os.path.join(ROOT, "scripts", "output")
os.makedirs(CACHE, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

TATOEBA_ENG = "https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences_detailed.tsv.bz2"
TATOEBA_CMN = "https://downloads.tatoeba.org/exports/per_language/cmn/cmn_sentences_detailed.tsv.bz2"
TATOEBA_LINKS = "https://downloads.tatoeba.org/exports/links.tar.bz2"
LINGUABASE_VOCAB = "https://huggingface.co/datasets/linguabase/linguabase/resolve/main/vocabulary/vocabulary.core.tsv.gz"

LEVELS = ["Beginner", "Elementary", "Intermediate", "Upper-Intermediate", "Advanced"]


def download(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        print(f"cache hit: {os.path.basename(dest)}")
        return dest
    print(f"downloading {url} ...")
    req = urllib.request.Request(url, headers={"User-Agent": "EnglishLearning-materials-pipeline/1.0"})
    with urllib.request.urlopen(req) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(1024 * 256)
            if not chunk:
                break
            f.write(chunk)
    print(f"saved {dest} ({os.path.getsize(dest)/1e6:.1f} MB)")
    return dest


def iter_bz2_lines(path):
    with bz2.open(path, "rt", encoding="utf-8", errors="replace") as f:
        yield from f


def norm_en(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower()).strip()


def site_vocab():
    """從 vocabulary.js 解析本站單字與程度（單句一行 tuple 格式）。"""
    path = os.path.join(ROOT, "src", "data", "vocabulary.js")
    pat = re.compile(r'^\s*\["([^"]+)",.*?"(Beginner|Elementary|Intermediate|Upper-Intermediate|Advanced)"\s*,', re.M)
    out = {}
    with open(path, encoding="utf-8") as f:
        for m in pat.finditer(f.read()):
            out[m.group(1).lower()] = m.group(2)
    return out


def existing_sentences_norm():
    """排除本站既有例句與句子，避免重複收錄。"""
    excluded = set()
    for rel in ["src/data/listening.js", "src/data/vocabulary.js", "src/data/grammar.js"]:
        path = os.path.join(ROOT, rel)
        if not os.path.exists(path):
            continue
        text = open(path, encoding="utf-8").read()
        for m in re.finditer(r"""["']([A-Z][^"']{15,120})["']""", text):
            s = m.group(1)
            if " " in s and sum(c.isalpha() or c.isspace() for c in s) / max(len(s), 1) > 0.8:
                excluded.add(norm_en(s))
    return excluded


# ---------------- Linguabase (CC0) ----------------

STOPWORDS = set("""the be to of and a in that it was for on are as with his they i at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run""".split())


def build_linguabase(limit=300, max_rank=8000):
    dest = download(LINGUABASE_VOCAB, os.path.join(CACHE, "linguabase-vocabulary.core.tsv.gz"))
    vocab = site_vocab()
    rows = []
    with gzip.open(dest, "rt", encoding="utf-8") as f:
        header = f.readline().rstrip("\n").split("\t")
        idx = {name: i for i, name in enumerate(header)}
        for line in f:  # 檔案列序非排名序，必須掃完整表再依 familiarity_rank 篩選
            parts = line.rstrip("\n").split("\t")
            if len(parts) < len(header):
                continue
            word = parts[idx["word"]]
            if "is_mwe" in idx and parts[idx["is_mwe"]] in ("True", "true", "1"):
                continue
            if " " in word or not re.fullmatch(r"[a-z]{2,12}", word):
                continue
            if word in vocab or word in STOPWORDS:
                continue
            try:
                rank = int(parts[idx["familiarity_rank"]])
                score = float(parts[idx["familiarity_score"]])
            except Exception:
                continue
            if rank > max_rank:
                continue
            rows.append((rank, word, score))
    rows.sort()
    candidates = [
        {
            "word": w,
            "familiarity_rank": r,
            "familiarity_score": s,
            "source": "Linguabase vocabulary.core (CC0 1.0)",
            "chinese": None,   # 待補：原始資料未提供
            "cefr": None,      # 待補：原始資料未提供
            "partOfSpeech": None,
            "example": None,
            "status": "pending-authoring",
        }
        for r, w, s in rows[:limit]
    ]
    out = os.path.join(OUT_DIR, "linguabase-candidates.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(candidates, f, ensure_ascii=False, indent=2)
    print(f"Linguabase candidates written: {out} ({len(candidates)} words, zh/CEFR pending)")
    for c in candidates[:30]:
        print(f"  #{c['familiarity_rank']:5d} {c['word']} ({c['familiarity_score']:.3f})")


# ---------------- Tatoeba (CC BY 2.0 FR) ----------------

def parse_detailed(path, keep_ids=None):
    """回傳 {id: (text, username)}。欄位：id lang text username date_added date_modified"""
    out = {}
    for line in iter_bz2_lines(path):
        parts = line.rstrip("\n").split("\t", 5)
        if len(parts) < 4:
            continue
        sid = parts[0]
        if keep_ids is not None and sid not in keep_ids:
            continue
        user = parts[3].strip()
        out[sid] = (parts[2].strip(), "(unknown)" if user in ("\\N", "") else user)
    return out


def build_tatoeba(per_level=12):
    eng_path = download(TATOEBA_ENG, os.path.join(CACHE, "eng_sentences_detailed.tsv.bz2"))
    cmn_path = download(TATOEBA_CMN, os.path.join(CACHE, "cmn_sentences_detailed.tsv.bz2"))
    links_path = download(TATOEBA_LINKS, os.path.join(CACHE, "links.tar.bz2"))

    print("parsing cmn sentences ...")
    cmn = parse_detailed(cmn_path)
    cmn_ids = set(cmn.keys())
    print(f"cmn sentences: {len(cmn)}")

    print("scanning links (streaming) ...")
    eng_ids = set()
    with open(links_path, "rb") as fh:
        with tarfile.open(fileobj=fh, mode="r|bz2") as tf:
            for member in tf:
                if not member.isfile():
                    continue
                src = tf.extractfile(member)
                if src is None:
                    continue
                for raw in src:
                    a_b, _, b_b = raw.partition(b"\t")
                    if not b_b:
                        continue
                    a = a_b.decode().strip()
                    b = b_b.decode().strip()
                    if b in cmn_ids:
                        eng_ids.add(a)
                    elif a in cmn_ids:
                        eng_ids.add(b)
    print(f"english ids linked to cmn: {len(eng_ids)}")

    print("parsing linked english sentences ...")
    eng = parse_detailed(eng_path, keep_ids=eng_ids)
    print(f"english sentences kept: {len(eng)}")

    # 建立配對 eng_id -> (trans_id, zh, cmn_author)（取最小 trans_id，結果可重現）
    pairs = {}
    with open(links_path, "rb") as fh:
        with tarfile.open(fileobj=fh, mode="r|bz2") as tf:
            for member in tf:
                if not member.isfile():
                    continue
                src = tf.extractfile(member)
                if src is None:
                    continue
                for raw in src:
                    a_b, _, b_b = raw.partition(b"\t")
                    if not b_b:
                        continue
                    a = a_b.decode().strip()
                    b = b_b.decode().strip()
                    if a in eng and b in cmn:
                        key, tid = a, b
                    elif b in eng and a in cmn:
                        key, tid = b, a
                    else:
                        continue
                    if key not in pairs or int(tid) < int(pairs[key][0]):
                        pairs[key] = (tid, cmn[tid][0], cmn[tid][1])
    print(f"en-cmn pairs: {len(pairs)}")

    vocab = site_vocab()
    excluded = existing_sentences_norm()

    def level_of(en_text):
        tokens = [re.sub(r"[^a-z']", "", t.lower()) for t in en_text.split()]
        matched = []
        for tok in tokens:
            for form in (tok, tok.rstrip("s"), tok[:-2] if tok.endswith("es") else tok,
                         tok[:-3] + "e" if tok.endswith("ies") else tok,
                         tok[:-3] if tok.endswith("ing") else tok, tok[:-2] if tok.endswith("ed") else tok):
                if form in vocab:
                    matched.append(vocab[form])
                    break
        if not matched:
            return None, 0
        lvl = max(matched, key=lambda x: LEVELS.index(x))
        words = len(tokens)
        if words >= 13:
            lvl = LEVELS[min(len(LEVELS) - 1, LEVELS.index(lvl) + 1)]
        return lvl, len(matched)

    # 人工審核黑名單（英文或中文錯誤/不自然，逐句確認後剔除）：
    # 518931 iPhone 那句中文誤譯為「蘋果」；1463235 英文不合文法；406015 英文不自然；
    # 274335 中翻過度意譯；954916 中譯遺漏 e-book revolution；11272863 片語 coming out of the closet 未譯出原意；
    # 4152332 奇怪比喻句不適合初級；4736966 中譯主詞錯誤（他們/我們）；6339483 英文不合文法；2435915 Apple 公司名簡稱易誤解
    BLOCKLIST = {"518931", "1463235", "406015", "274335", "954916", "11272863", "4152332", "4736966", "6339483", "2435915"}
    candidates = []
    seen = set(excluded)
    seen_zh = set()
    max_words_by_level = {"Beginner": 8, "Elementary": 10, "Intermediate": 13, "Upper-Intermediate": 15, "Advanced": 15}
    for en_id in sorted(eng.keys(), key=lambda x: int(x)):
        if en_id in BLOCKLIST:
            continue
        trans_id, zh, cmn_author = pairs.get(en_id, (None, None, None))
        if not trans_id:
            continue
        en_text, en_author = eng[en_id]
        words = en_text.split()
        if not (3 <= len(words) <= 15 and 12 <= len(en_text) <= 95):
            continue
        if not re.match(r"^[A-Z\"']", en_text) or not re.search(r"[.!?]['\"]?$", en_text):
            continue
        if re.search(r"\d|http|www\.|@|\.\.\.|—|–", en_text):
            continue
        if sum(c.isalpha() for c in en_text) / max(len(en_text), 1) < 0.75:
            continue
        # 句中大寫詞過多（人名/專名比例高）直接略過
        caps = [w for w in words[1:] if w[:1].isupper()]
        if len(caps) > 1:
            continue
        if not re.search(r"[一-鿿]", zh) or len(zh) > 45 or len(zh) < 3:
            continue
        n = norm_en(en_text)
        if n in seen:
            continue
        seen.add(n)
        if zh in seen_zh:  # 中文翻譯相同視為重複（避免同義改寫句占兩個名額）
            continue
        seen_zh.add(zh)
        lvl, hits = level_of(en_text)
        if not lvl or hits == 0:
            continue
        if len(words) > max_words_by_level[lvl]:
            continue
        candidates.append({
            "tatoebaId": en_id, "transId": trans_id, "en": en_text, "zh": zh,
            "level": lvl, "enAuthor": en_author or "(unknown)", "cmnAuthor": cmn_author or "(unknown)",
            "_hits": hits,
        })

    # 程度配額：相關度高、句子短者優先；同分以 id 排序保證可重現。
    # 貪婪去重：與已選句子英文詞集的重疊係數（交集/較小集合）> 0.6 視為近似重複跳過（短句適用）。
    def tokset(text):
        return {re.sub(r"[^a-z']", "", t.lower()) for t in text.split() if len(t.strip(".,!?")) > 1}

    selected = []
    for lvl in LEVELS:
        pool = [c for c in candidates if c["level"] == lvl]
        pool.sort(key=lambda c: (-c["_hits"], len(c["en"]), int(c["tatoebaId"])))
        picked = []
        for c in pool:
            if len(picked) >= per_level:
                break
            cs = tokset(c["en"])
            if any(len(cs & tokset(p["en"])) / max(min(len(cs), len(tokset(p["en"]))), 1) > 0.6 for p in picked):
                continue
            picked.append(c)
        selected.extend(picked)
    selected.sort(key=lambda c: (LEVELS.index(c["level"]), int(c["tatoebaId"])))
    print(f"selected: {len(selected)} sentences")

    converted = False
    try:
        from opencc import OpenCC
        conv = OpenCC("s2t")
        for s in selected:
            # s2t 是通用繁體：裏->裡、喫->吃 為同義字形調整（非改譯），符合台灣慣用字
            zh = conv.convert(s["zh"]).replace("裏", "裡").replace("喫", "吃")
            if zh.endswith("."):
                zh = zh[:-1] + "。"
            if zh and zh[-1] not in "。！？…」』":
                zh += "。"
            s["zh"] = zh
        converted = True
    except Exception as e:
        print(f"opencc unavailable ({e}); keeping cmn as-is")

    today = date.today().isoformat()
    lines = [
        "// 本檔案由 scripts/build-public-materials.py 自動產生，請勿手動編輯。重新產生：python scripts/build-public-materials.py --tatoeba",
        "// 資料來源：Tatoeba 公開下載資料集（eng/cmn sentences_detailed + links），授權 CC BY 2.0 FR。",
        f"// 產生日期：{today}｜簡繁轉換：{'是（opencc s2t）' if converted else '否（保留 cmn 原文）'}｜程度為本站依詞彙與長度估計，非原始資料提供。",
        "// 音訊未包含：Tatoeba 音訊為個別授權，與文字授權不同，本站不下載使用。每句作者保留於 enAuthor/cmnAuthor。",
        "export const TATOEBA_SENTENCES = [",
    ]
    for s in selected:
        entry = {k: s[k] for k in ["tatoebaId", "transId", "en", "zh", "level", "enAuthor", "cmnAuthor"]}
        entry["source"] = "Tatoeba"
        entry["license"] = "CC BY 2.0 FR"
        entry["id"] = f"tb-{s['tatoebaId']}"
        ordered = {k: entry[k] for k in ["id", "tatoebaId", "transId", "en", "zh", "level", "enAuthor", "cmnAuthor", "source", "license"]}
        lines.append("  " + json.dumps(ordered, ensure_ascii=False) + ",")
    lines.append("];")
    lines.append("")
    lines.append("export const TATOEBA_META = {")
    lines.append('  source: "Tatoeba (https://tatoeba.org/downloads)",')
    lines.append('  license: "CC BY 2.0 FR (https://creativecommons.org/licenses/by/2.0/fr/)",')
    lines.append(f'  generatedAt: "{today}",')
    lines.append(f"  count: {len(selected)},")
    lines.append("};")
    out_path = os.path.join(ROOT, "src", "data", "tatoebaSentences.js")
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))
    print(f"written: {out_path}")
    for s in selected:
        print(f"  [{s['level']}] {s['en']} | {s['zh']} | @{s['enAuthor']}")


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("--tatoeba", action="store_true")
    ap.add_argument("--linguabase", action="store_true")
    ap.add_argument("--per-level", type=int, default=12)
    args = ap.parse_args()
    if args.linguabase:
        build_linguabase()
    if args.tatoeba:
        build_tatoeba(args.per_level)
    if not args.tatoeba and not args.linguabase:
        print(__doc__)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
