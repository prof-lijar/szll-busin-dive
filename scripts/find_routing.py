import re

with open('/Users/hex/.gemini/antigravity-ide/brain/cc25c658-22d8-4ab5-9075-d3ff7faac492/.system_generated/steps/35/content.md', 'r', encoding='utf-8') as f:
    content = f.read()

# Let's search for how the app switches between screens.
# Usually there is a state variable like activeTab or page.
# Let's find occurrences of "explore" or "planner" in state hooks or navigation buttons.
target = "Explore Now"
pos = content.find(target)
if pos != -1:
    print(f"Found 'Explore Now' at {pos}")
    # Print the code surrounding it, let's say 4000 characters before and 4000 characters after
    start = max(0, pos - 15000)
    end = min(len(content), pos + 15000)
    with open('/Users/hex/Desktop/div/szll_way/scripts/routing_context.txt', 'w', encoding='utf-8') as out:
        out.write(content[start:end])
    print("Context saved to scripts/routing_context.txt")
else:
    print("Not found")
