#!/usr/bin/env python3
import json, os, time, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

API = 'https://qbank-api.collegeboard.org/msreportingquestionbank-prod/questionbank/digital/'

DIFFICULTY = {1: 'Easy', 2: 'Easy', 3: 'Easy', 4: 'Medium', 5: 'Medium', 6: 'Hard', 7: 'Hard'}

def post(path, body, retries=3):
    url = API + path
    data = json.dumps(body).encode('utf-8')
    headers = {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
    }
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, data=data, headers=headers)
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode('utf-8'))
        except Exception as e:
            if attempt == retries - 1:
                return None
            time.sleep(1.0 * (attempt + 1))
    return None

def normalize(meta, d, section):
    q = {
        'id': meta['questionId'],
        'ext': meta.get('external_id') or meta.get('ibn') or '',
        'section': section,
        'band': meta.get('score_band_range_cd') or 4,
        'difficulty': DIFFICULTY.get(meta.get('score_band_range_cd'), 'Medium'),
        'domain': meta.get('primary_class_cd_desc', ''),
        'skill': (meta.get('skill_desc') or '').strip(),
        'updated': meta.get('updateDate', int(time.time()*1000))
    }
    if 'item_id' in d:
        ans = d.get('answer', {})
        q['stimulus'] = d.get('body', '')
        q['stem'] = d.get('prompt', '')
        q['rationale'] = ans.get('rationale', '')
        if ans.get('style') == 'Multiple Choice':
            q['type'] = 'mcq'
            choices_dict = ans.get('choices', {})
            q['choices'] = [choices_dict[k]['body'] for k in sorted(choices_dict.keys())]
            key = (ans.get('correct_choice') or '').upper()
            if not key:
                import re
                m = re.search(r'Choice ([A-D]) is', q['rationale'])
                if m: key = m.group(1)
            q['answer'] = [key] if key else ['A']
        else:
            q['type'] = 'spr'
            import re
            m = re.search(r'The correct answer is (?:either )?([^\.]+)\.', q['rationale'])
            if m:
                keys = [k.strip() for k in re.split(r',|\sor\s', m.group(1)) if k.strip()]
                q['answer'] = keys if keys else ['0']
            else:
                q['answer'] = ['0']
    else:
        q['type'] = d.get('type', 'mcq')
        q['stimulus'] = d.get('stimulus', '')
        q['stem'] = d.get('stem', '')
        q['rationale'] = d.get('rationale', '')
        q['answer'] = d.get('correct_answer', ['A'])
        if q['type'] == 'mcq':
            q['choices'] = [opt.get('content', '') for opt in d.get('answerOptions', [])]
        else:
            if not isinstance(q['answer'], list):
                q['answer'] = [str(q['answer'])]
    return q

def main():
    os.makedirs('data', exist_ok=True)
    os.makedirs('cache', exist_ok=True)
    
    # 4 RW domains, 4 Math domains
    rw_domains = ['CAS', 'INI', 'SEC', 'EOI']
    math_domains = ['H', 'P', 'Q', 'S']
    
    selected_meta = []
    
    print("Fetching question list from College Board Question Bank...")
    for d in rw_domains:
        items = post('get-questions', {'asmtEventId': 99, 'test': 1, 'domain': d})
        if items:
            # Sort by difficulty bands to get balanced spread
            by_band = {}
            for item in items:
                b = item.get('score_band_range_cd') or 4
                by_band.setdefault(b, []).append(item)
            picked = []
            # Pick ~35 questions per RW domain (total ~140 RW)
            for b in sorted(by_band.keys()):
                picked.extend(by_band[b][:6])
            print(f"Domain RW {d}: picked {len(picked)} questions")
            for item in picked:
                selected_meta.append((item, 'Reading & Writing'))
                
    for d in math_domains:
        items = post('get-questions', {'asmtEventId': 99, 'test': 2, 'domain': d})
        if items:
            by_band = {}
            for item in items:
                b = item.get('score_band_range_cd') or 4
                by_band.setdefault(b, []).append(item)
            picked = []
            # Pick ~30 questions per Math domain (total ~120 Math)
            for b in sorted(by_band.keys()):
                picked.extend(by_band[b][:5])
            print(f"Domain Math {d}: picked {len(picked)} questions")
            for item in picked:
                selected_meta.append((item, 'Math'))
                
    print(f"Total questions to fetch: {len(selected_meta)}")
    
    all_questions = []
    
    def fetch_item(entry):
        meta, section = entry
        ext_id = meta.get('external_id') or meta.get('ibn')
        if not ext_id:
            return None
        details = post('get-question', {'external_id': ext_id})
        if not details:
            return None
        try:
            return normalize(meta, details, section)
        except Exception as err:
            return None

    # Fetch concurrently with thread pool
    count = 0
    with ThreadPoolExecutor(max_workers=6) as executor:
        futures = {executor.submit(fetch_item, entry): entry for entry in selected_meta}
        for future in as_completed(futures):
            res = future.result()
            if res:
                all_questions.append(res)
            count += 1
            if count % 25 == 0 or count == len(selected_meta):
                print(f"Progress: {count}/{len(selected_meta)} (Saved: {len(all_questions)})")
                
    print(f"Successfully collected {len(all_questions)} official questions!")
    
    bundle = {
        'kind': 'sat-practice-questions',
        'exported': int(time.time() * 1000),
        'questions': all_questions
    }
    
    with open('data/questions.json', 'w', encoding='utf-8') as f:
        json.dump(bundle, f, ensure_ascii=False)
        
    with open('cache/questions.json', 'w', encoding='utf-8') as f:
        json.dump(bundle, f, ensure_ascii=False)
        
    print(f"Wrote questions to data/questions.json ({os.path.getsize('data/questions.json') / 1024:.1f} KB)")

if __name__ == '__main__':
    main()
