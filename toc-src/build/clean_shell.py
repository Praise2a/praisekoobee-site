"""Remove the previous chapter's script, start and css tags from a live chapter page so it can be used as a shell."""
import sys, re
t = open(sys.argv[1], encoding='utf-8').read()
t = re.sub(r'<script src="ls/[^"]*"></script>\n?', '', t)
t = re.sub(r'<script>JD\.ui\.start\([^<]*</script>\n?', '', t)
t = re.sub(r'<link rel="stylesheet" href="ls/ls\.css">\n?', '', t)
open(sys.argv[2], 'w', encoding='utf-8').write(t)
print('scripts left', len(re.findall(r'src="ls/', t)))
