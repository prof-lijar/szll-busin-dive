import re

with open('/Users/hex/.gemini/antigravity-ide/brain/cc25c658-22d8-4ab5-9075-d3ff7faac492/.system_generated/steps/35/content.md', 'r', encoding='utf-8') as f:
    content = f.read()

# Find the start of our App code
start_marker = "v=o(((e,t)=>{t.exports=_()})),y=c(g(),1),b=c(u(),1),x=v()"
start_idx = content.find(start_marker)

if start_idx != -1:
    app_code = content[start_idx:]
    
    # Let's do some simple formatting to make it readable:
    # 1. Add newlines after semicolons
    # 2. Add newlines after opening braces and before closing braces
    # 3. Format common React.js / jsxDev calls
    
    # We can use a simple parser or regex replacements
    formatted = app_code
    formatted = formatted.replace("),", "),\n")
    formatted = formatted.replace("};", "};\n")
    formatted = formatted.replace(");", ");\n")
    formatted = formatted.replace("const ", "\nconst ")
    formatted = formatted.replace("function ", "\nfunction ")
    formatted = formatted.replace("return ", "\nreturn ")
    formatted = formatted.replace("let ", "\nlet ")
    formatted = formatted.replace("var ", "\nvar ")
    formatted = formatted.replace("===", " === ")
    
    # Add indentation logic based on curly braces
    lines = formatted.split("\n")
    indent = 0
    indented_lines = []
    for line in lines:
        line = line.strip()
        if not line:
            continue
        # Check closing braces first
        close_braces = line.count("}") + line.count("]") + line.count(")")
        open_braces = line.count("{") + line.count("[") + line.count("(")
        
        diff = open_braces - close_braces
        if diff < 0:
            indent += diff
        
        indented_lines.append("  " * max(0, indent) + line)
        
        if diff > 0:
            indent += diff
            
    with open('/Users/hex/Desktop/div/szll_way/scripts/App_pretty.jsx', 'w', encoding='utf-8') as out:
        out.write("\n".join(indented_lines))
    print("Success! Written to scripts/App_pretty.jsx")
else:
    print("Start marker not found")
