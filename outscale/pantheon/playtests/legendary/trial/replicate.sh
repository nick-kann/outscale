#!/bin/bash
set -eu
mkdir -p raw
bash batch.sh screen 18
bash batch.sh extra 72
bash batch.sh compare 1800
bash batch.sh lineup 144
bash batch.sh confirm 432 fast ares+zeus,buddha+hercules,athena+buddha,hades+zeus,buddha+heimdall,athena+odin,hercules+zeus,hermes+zeus,ares+buddha,ares+tortoise,heimdall+zeus,david+heimdall,athena+hades,hercules+hermes,hades+anubis,heimdall+ra,ares+hades,apollo+zeus,buddha+zeus,apollo+gingerbread,medusa+zeus,ahab+hades,beowulf+hades,ares+blackbeard
bash batch.sh hard 72 lookahead ares+zeus,hades+zeus,buddha+hercules,hercules+hermes
bash batch.sh stress 432 fast hercules+hermes,hades+anubis,athena+hades,ares+zeus,heimdall+ra,hermes+mulan,athena+hercules,hermes+buddha
bash batch.sh relay 1800
bash batch.sh follow 72 lookahead hercules+zeus,buddha+zeus
python3 results.py screen extra compare lineup confirm hard stress relay follow
node -e "const c=require('./rules.cjs').engine();require('fs').writeFileSync('names.json',JSON.stringify(Object.fromEntries(Object.entries(c.fighters).map(([id,v])=>[id,v[0]]))))"
python3 explore.py
