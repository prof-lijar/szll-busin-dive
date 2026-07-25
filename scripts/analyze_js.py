import re

with open('/Users/hex/.gemini/antigravity-ide/brain/cc25c658-22d8-4ab5-9075-d3ff7faac492/.system_generated/steps/35/content.md', 'r', encoding='utf-8') as f:
    content = f.read()

# find all strings inside quotes
strings = re.findall(r'"([^"\\]*(?:\\.[^"\\]*)*)"|\'([^\'\\]*(?:\\.[^\'\\]*)*)\'|`([^`\\]*(?:\\.[^`\\]*)*)`', content)

all_strings = []
for s in strings:
    val = s[0] or s[1] or s[2]
    if val:
        all_strings.append(val)

# Filter strings that look like english words/phrases/paths
filtered = []
for s in all_strings:
    s = s.strip()
    if not s:
        continue
    # route paths
    if s.startswith('/') and len(s) > 1 and not s.startswith('//') and not s.startswith('/assets/'):
        filtered.append(('PATH', s))
    # text strings
    elif len(s) > 2 and any(c.isalpha() for c in s):
        # exclude common minified variables/JS keywords
        if s in ['useCallback', 'useEffect', 'useState', 'useMemo', 'useContext', 'useReducer', 'useRef', 'strict', 'production', 'default', 'prototype', 'object', 'function']:
            continue
        s_lower = s.lower()
        if any(keyword in s_lower for keyword in ['itinerary', 'route', 'dashboard', 'main', 'page', 'map', 'demand', 'citizen', 'verify', 'priority', 'szll', 'way', 'accessible', 'travel', 'mobility', 'wheelchair', 'barrier', 'user', 'profile', 'admin', 'report', 'issue']):
            filtered.append(('KEYWORD', s))
        elif any(c.isupper() for c in s) or ' ' in s:
            if len(s) < 200: # ignore very long strings that might be SVG path data or chunks of text
                filtered.append(('TEXT', s))

# Write to a file for us to view
with open('/Users/hex/Desktop/div/szll_way/scripts/analysis_output.txt', 'w', encoding='utf-8') as out:
    for t, val in sorted(list(set(filtered))):
        out.write(f"[{t}] {val}\n")

print(f"Extracted {len(filtered)} items.")
