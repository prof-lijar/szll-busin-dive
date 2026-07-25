import re

with open('/Users/hex/.gemini/antigravity-ide/brain/cc25c658-22d8-4ab5-9075-d3ff7faac492/.system_generated/steps/35/content.md', 'r', encoding='utf-8') as f:
    content = f.read()

# Let's search for some distinct UI terms and print context around them.
keywords = [
    "Your Barrier-Free Day",
    "Accessibility Profile",
    "Haeundae Beach",
    "Gamcheon Village",
    "Café Momos",
    "Create Itinerary",
    "Start Navigation"
]

output_lines = []

for kw in keywords:
    output_lines.append(f"=== Keyword: {kw} ===")
    matches = [m.start() for m in re.finditer(re.escape(kw), content)]
    for idx, pos in enumerate(matches):
        start = max(0, pos - 1500)
        end = min(len(content), pos + 1500)
        snippet = content[start:end]
        output_lines.append(f"--- Match {idx+1} at index {pos} ---")
        output_lines.append(snippet)
        output_lines.append("\n" + "="*50 + "\n")

with open('/Users/hex/Desktop/div/szll_way/scripts/snippet_analysis.txt', 'w', encoding='utf-8') as out:
    out.write("\n".join(output_lines))

print("Snippets written to scripts/snippet_analysis.txt")
