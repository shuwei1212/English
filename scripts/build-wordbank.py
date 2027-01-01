#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
擴充詞庫產生流程（合法公開資料整合）

資料來源與授權：
1. Linguabase vocabulary.core（CC0 1.0，Hugging Face: linguabase/linguabase）
   - 僅提供詞形、熟悉度分數與排名。中文/CEFR/音標/詞性/例句原始資料沒有提供。
2. CC-CEDICT（CC BY-SA 4.0，MDBG 官方下載）
   - 以英文 gloss 反查中文詞頭，作為該英文詞的中文對照（衍生部分同樣適用 BY-SA，
     每筆保留 chineseSource 標示）。無對照時 chinese=null 並標示待補。
3. Tatoeba（CC BY 2.0 FR，官方下載 eng/cmn detailed + links）
   - 例句與英中翻譯，逐句保留作者；音訊為個別授權，不使用。

本流程的估計（非原始資料提供，程式碼與輸出皆明確標示）：
- 學習階段以熟悉度排名區間估計：國小 <=300、國中 <=2000、高中 <=4500、升學衝刺 <=7000，
  對應本站 CEFR 近似 A1/A2/B1/B2；不是教育部官方課綱詞表。
- ipa / partOfSpeech 原始來源未提供，一律 null 待補，畫面顯示「待補」徽章。

輸出：src/data/wordBank.js（Vocabulary 頁以 dynamic import 懶載入，不進主 bundle）

用法：python scripts/build-wordbank.py
"""

import bz2
import gzip
import json
import os
import re
import sys
import tarfile
import urllib.request
from datetime import date

import importlib.util
_spec = importlib.util.spec_from_file_location(
    "materials", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-public-materials.py"))
_m = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_m)
STOPWORDS, download, parse_detailed, CACHE, ROOT, site_vocab = (
    _m.STOPWORDS, _m.download, _m.parse_detailed, _m.CACHE, _m.ROOT, _m.site_vocab)

LINGUABASE_VOCAB = "https://huggingface.co/datasets/linguabase/linguabase/resolve/main/vocabulary/vocabulary.core.tsv.gz"
CEDICT_URL = "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz"
TATOEBA_ENG = "https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences_detailed.tsv.bz2"
TATOEBA_CMN = "https://downloads.tatoeba.org/exports/per_language/cmn/cmn_sentences_detailed.tsv.bz2"
TATOEBA_LINKS = "https://downloads.tatoeba.org/exports/links.tar.bz2"

PROFANITY = set("""fuck fucking fucker shit shitty bitch bitches damn hell sex sexual porn penis vagina erection orgasm masturbate whore slut retard retarded nigger nigga faggot dyke bastard asshole cunt cock pussy tit tits boob boobs nude naked stripper prostitute abortion aborted incest bestiality pedophile pervert molester rapist sodomy""".split())

MAX_RANK = 7000


def stage_of(rank):
    if rank <= 300:
        return "國小", "A1"
    if rank <= 2000:
        return "國中", "A2"
    if rank <= 4500:
        return "高中", "B1"
    return "升學衝刺", "B2"


def load_candidates():
    dest = download(LINGUABASE_VOCAB, os.path.join(CACHE, "linguabase-vocabulary.core.tsv.gz"))
    existing = set(site_vocab().keys())
    rows = []
    with gzip.open(dest, "rt", encoding="utf-8") as f:
        header = f.readline().rstrip("\n").split("\t")
        idx = {n: i for i, n in enumerate(header)}
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) < len(header):
                continue
            word = parts[idx["word"]]
            if "is_mwe" in idx and parts[idx["is_mwe"]] in ("True", "true", "1"):
                continue
            if not re.fullmatch(r"[a-z]{2,14}", word):
                continue
            if word in existing or word in STOPWORDS or word in PROFANITY:
                continue
            try:
                rank = int(parts[idx["familiarity_rank"]])
            except Exception:
                continue
            if rank > MAX_RANK:
                continue
            rows.append((rank, word))
    rows.sort()
    return rows


def load_cedict_index():
    """英文 gloss（單字）-> [(繁體詞頭, gloss 位置, 檔案序)] 全部命中"""
    dest = download(CEDICT_URL, os.path.join(CACHE, "cedict_1_0_ts_utf-8_mdbg.txt.gz"))
    pat = re.compile(r"^(\S+) (\S+) \[([^\]]*)\] \/(.*)\/\s*$")
    index = {}
    total = 0
    with gzip.open(dest, "rt", encoding="utf-8") as f:
        for line in f:
            if line.startswith("#") or not line.strip():
                continue
            m = pat.match(line.rstrip("\n"))
            if not m:
                continue
            trad = m.group(1)
            alts = []
            for definition in m.group(4).split("/"):
                alts.extend(definition.split(","))
            for pos, alt in enumerate(alts):
                a = re.sub(r"\([^)]*\)", "", alt).strip().lower()
                a = re.sub(r"\s+", " ", a).strip()
                if not re.fullmatch(r"[a-z][a-z'-]*", a):
                    continue
                index.setdefault(a, []).append((trad, pos, total))
                if a.startswith("to ") and re.fullmatch(r"[a-z]+", a[3:]):
                    index.setdefault(a[3:], []).append((trad, pos, total))
            total += 1
    print(f"CEDICT entries parsed: {total}, english gloss index: {len(index)}")
    return index


def pick_chinese(word, index, freq):
    """以 Tatoeba 中文語料詞頻挑最常用對照；只接受主要義項（gloss 位置<=1）且頻率達門檻者，品質優先於覆蓋率。"""
    forms = [word]
    if word.endswith("ies") and len(word) > 4:
        forms.append(word[:-3] + "y")
    elif word.endswith("es") and len(word) > 3:
        forms.append(word[:-2])
    elif word.endswith("s") and len(word) > 3:
        forms.append(word[:-1])
    scored = []
    seen = set()
    for f in forms:
        for trad, pos, order in index.get(f, []):
            if trad in seen or pos > 2:
                continue
            seen.add(trad)
            fr = freq.get(trad, 0)
            effective = fr * (1.0 if len(trad) >= 2 else 0.05)  # 單字詞頭多為語素，降權
            scored.append((-effective, pos, order, trad, fr))
    if not scored:
        return None
    scored.sort()
    _, pos, _, trad, fr = scored[0]
    if len(trad) >= 2 and ((pos == 0 and fr >= 3) or (pos <= 2 and fr >= 20)):
        return trad
    if len(trad) == 1 and pos == 0 and fr >= 100:
        return trad
    return None


def cmn_traditional_freq(conv):
    """Tatoeba 中文句子（轉繁體後）的 1-4 字 CJK 子串頻率，用於對照詞品質評分。"""
    from collections import Counter
    cmn_path = download(TATOEBA_CMN, os.path.join(CACHE, "cmn_sentences_detailed.tsv.bz2"))
    cmn = parse_detailed(cmn_path)
    counter = Counter()
    for text, _user in cmn.values():
        t = conv.convert(text) if conv else text
        chars = [c for c in t if "一" <= c <= "鿿"]
        s = "".join(chars)
        for n in (1, 2, 3, 4):
            for i in range(len(s) - n + 1):
                counter[s[i:i + n]] += 1
    return counter


IRREGULAR_BASE = {
    "slept": "sleep", "meant": "mean", "sold": "sell", "told": "tell", "gave": "give",
    "took": "take", "went": "go", "came": "come", "saw": "see", "knew": "know",
    "thought": "think", "bought": "buy", "brought": "bring", "caught": "catch",
    "taught": "teach", "found": "find", "left": "leave", "felt": "feel", "kept": "keep",
    "held": "hold", "became": "become", "began": "begin", "broke": "break", "chose": "choose",
    "drove": "drive", "ate": "eat", "drank": "drink", "sang": "sing", "sat": "sit",
    "won": "win", "lost": "lose", "paid": "pay", "said": "say", "sent": "send",
    "spent": "spend", "stood": "stand", "understood": "understand", "wrote": "write",
    "grew": "grow", "flew": "fly", "forgot": "forget", "got": "get", "hid": "hide",
    "rode": "ride", "ran": "run", "spoke": "speak", "swam": "swim", "wore": "wear",
    "woke": "wake", "children": "child", "men": "man", "women": "woman", "feet": "foot",
    "teeth": "tooth", "mice": "mouse", "people": "person", "was": "be", "were": "be",
    "been": "be", "gone": "go", "done": "do", "seen": "see", "taken": "take",
    "spoken": "speak", "written": "write", "broken": "break", "chosen": "choose",
    "driven": "drive", "eaten": "eat", "drunk": "drink", "sung": "sing", "worn": "wear",
    "born": "bear", "led": "lead", "met": "meet", "sat": "sit", "won": "win",
}


def drop_inflections(rows, existing):
    """rows: [(rank, word)] 已依 rank 升序。基礎詞形只要存在於候選集/既有詞庫/停用詞表且排名較前，其屈折形即剔除。"""
    rank_by_word = {w: r for r, w in rows}
    out = []
    kept_words = set(existing)
    for rank, w in rows:
        bases = set()
        if w.endswith("ies") and len(w) > 4:
            bases.add(w[:-3] + "y")
        if w.endswith("es") and len(w) > 3:
            bases.add(w[:-2])
        if w.endswith("s") and len(w) > 3:
            bases.add(w[:-1])
        if w.endswith("ied") and len(w) > 4:
            bases.add(w[:-3] + "y")
        if w.endswith("ed") and len(w) > 3:
            bases.add(w[:-2]); bases.add(w[:-1]); bases.add(w[:-2] + "e")
            if len(w) > 4 and w[-3] == w[-4]:  # stopped -> stop（去重字尾）
                bases.add(w[:-3])
        if w.endswith("ing") and len(w) > 4:
            bases.add(w[:-3]); bases.add(w[:-3] + "e")
            if len(w) > 5 and w[-4] == w[-5]:  # getting -> get, running -> run
                bases.add(w[:-4])
        if w in IRREGULAR_BASE:
            bases.add(IRREGULAR_BASE[w])
        drop = False
        for b in bases:
            if b in kept_words or b in rank_by_word or b in STOPWORDS:
                drop = True
        if drop:
            continue
        out.append((rank, w))
        kept_words.add(w)
    return out


def load_tatoeba_examples(target_words):
    eng_path = download(TATOEBA_ENG, os.path.join(CACHE, "eng_sentences_detailed.tsv.bz2"))
    cmn_path = download(TATOEBA_CMN, os.path.join(CACHE, "cmn_sentences_detailed.tsv.bz2"))
    links_path = download(TATOEBA_LINKS, os.path.join(CACHE, "links.tar.bz2"))
    print("parsing cmn ...")
    cmn = parse_detailed(cmn_path)
    cmn_ids = set(cmn.keys())
    print("scanning links ...")
    eng_to_cmn = {}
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
                        eng_to_cmn.setdefault(a, b)
    needed = set(eng_to_cmn.keys())
    print("parsing english detailed (filtered) ...")
    eng = parse_detailed(eng_path, keep_ids=needed)
    print(f"english sentences with cmn translation: {len([i for i in eng if i in eng_to_cmn])}")

    # 依長度短到長掃描，每個目標詞取第一句含該詞（或其常見屈折形）的句子
    def tokens(text):
        return set(re.findall(r"[a-z']+", text.lower()))

    forms = {}
    for w in target_words:
        forms[w] = {w, w + "s", w + "es"}
    examples = {}
    ordered = sorted(eng.items(), key=lambda kv: len(kv[1][0]))
    remaining = set(target_words)
    for en_id, (text, author) in ordered:
        if not remaining:
            break
        if len(text) > 110 or len(text.split()) > 16:
            continue
        toks = tokens(text)
        hit = [w for w in list(remaining) if toks & forms[w]]
        if not hit:
            continue
        trans_id = eng_to_cmn.get(en_id)
        if not trans_id or trans_id not in cmn:
            continue
        zh, cmn_author = cmn[trans_id]
        for w in hit:
            examples[w] = {
                "example": text,
                "exampleZhRaw": zh,
                "exampleAuthor": author,
                "exampleTransAuthor": cmn_author,
                "tatoebaId": en_id,
                "transId": trans_id,
            }
            remaining.discard(w)
    print(f"words with tatoeba example: {len(examples)} / {len(target_words)}")
    return examples


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    candidates = drop_inflections(load_candidates(), set(site_vocab().keys()))
    print(f"after inflection filter: {len(candidates)}")
    print(f"candidate words (rank<={MAX_RANK}, excl. existing/stopwords): {len(candidates)}")
    cedict = load_cedict_index()
    examples = load_tatoeba_examples({w for _, w in candidates})

    converted = False
    try:
        from opencc import OpenCC
        conv = OpenCC("s2t")
        converted = True
    except Exception:
        conv = None

    print("building cmn traditional frequency table ...")
    freq = cmn_traditional_freq(conv)
    print(f"cmn ngram types: {len(freq)}")

    # 人工校正覆寫：自動對照對少數高頻多義詞不精確，逐一改用本站編寫並另行標示來源
    OVERRIDES = {}
    _ov_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "output", "chinese-overrides.json")
    if os.path.exists(_ov_path):
        with open(_ov_path, encoding="utf-8") as _f:
            OVERRIDES.update(json.load(_f))
    OVERRIDES.update({
        "yeah": "是的", "wife": "妻子", "you": "你", "cut": "切", "afraid": "害怕",
        "smoke": "煙", "correct": "正確的", "hot": "熱的", "advice": "建議",
        "pull": "拉", "animals": "動物", "moved": "移動",
    })

    entries = []
    for rank, word in candidates:
        chinese = pick_chinese(word, cedict, freq)
        chinese_source = "CC-CEDICT (CC BY-SA 4.0)" if chinese else None
        if word in OVERRIDES:
            chinese = OVERRIDES[word]
            chinese_source = "本站編寫（人工校正）"
        ex = examples.get(word)
        entry = {
            "id": "wb-" + word,
            "word": word,
            "chinese": chinese,
            "chineseSource": chinese_source,
            "cefr": stage_of(rank)[1],
            "stage": stage_of(rank)[0],
            "familiarityRank": rank,
            "partOfSpeech": None,  # 待補：來源未提供
            "ipa": None,           # 待補：來源未提供
            "example": ex["example"] if ex else None,
            "exampleZh": None,
            "exampleAuthor": ex["exampleAuthor"] if ex else None,
            "exampleTransAuthor": ex["exampleTransAuthor"] if ex else None,
            "tatoebaId": ex["tatoebaId"] if ex else None,
            "source": "wordbank",
        }
        if ex:
            zh = ex["exampleZhRaw"]
            if conv:
                zh = conv.convert(zh).replace("裏", "裡").replace("喫", "吃")
                if zh.endswith("."):
                    zh = zh[:-1] + "。"
                if zh and zh[-1] not in "。！？…」』":
                    zh += "。"
            entry["exampleZh"] = zh
        entries.append(entry)

    today = date.today().isoformat()
    lines = [
        "// 本檔案由 scripts/build-wordbank.py 自動產生，請勿手動編輯。重新產生：python scripts/build-wordbank.py",
        "// 詞形與熟悉度排名：Linguabase vocabulary.core（CC0 1.0）。中文對照：CC-CEDICT（CC BY-SA 4.0，英文 gloss 反查，無對照者為 null 待補）。",
        f"// 例句：Tatoeba（CC BY 2.0 FR，逐句保留作者），簡繁轉換：{'是（opencc s2t）' if converted else '否'}。音標/詞性：來源未提供，null 待補，以語音朗讀輔助。",
        f"// 階段（國小/國中/高中/升學衝刺）與 CEFR 為本站依熟悉度排名區間估計（<=300/2000/4500/7000），非教育部官方課綱或 Oxford 官方分級。產生日期：{today}。",
        "export const WORD_BANK = [",
    ]
    for e in entries:
        lines.append("  " + json.dumps(e, ensure_ascii=False) + ",")
    lines.append("];")
    lines.append("")
    lines.append("export const WORD_BANK_META = {")
    lines.append(f'  generatedAt: "{today}",')
    lines.append(f"  count: {len(entries)},")
    lines.append(f'  withChinese: {sum(1 for e in entries if e["chinese"])},')
    lines.append(f'  withExample: {sum(1 for e in entries if e["example"])},')
    lines.append("};")
    out = os.path.join(ROOT, "src", "data", "wordBank.js")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))
    print(f"written: {out}")
    from collections import Counter
    print("by stage:", dict(Counter(e["stage"] for e in entries)))
    print("with chinese:", sum(1 for e in entries if e["chinese"]), "/", len(entries))
    print("with example:", sum(1 for e in entries if e["example"]), "/", len(entries))
    for e in entries[:400:37]:
        print(f"  sample #{e['familiarityRank']} {e['word']} ({e['stage']}/{e['cefr']}) zh={e['chinese']} ex={str(e['example'])[:50]}")


if __name__ == "__main__":
    main()
