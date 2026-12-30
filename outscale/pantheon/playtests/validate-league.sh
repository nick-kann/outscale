#!/bin/sh
# From outscale/pantheon/board after building.
set -eu
league=../playtests/league.cjs
node "$league" matches melee/range/stage/defense,melee/range/stage/fire,melee/range/rush/defense,cheap/range/rush/defense,myth/range/build/fire,counter/range/defense/defense,palm/range/build/fire,rush/range/rush/fire,guard/range/build/fire,raider/build/rush/build,raider/defense/rush/defense,build/defense/build/defense,random/same/rush/build,random/same/rush/defense,random/same/build/defense,sweep/range/build/fire,relief/range/build/fire,flank/range/rush/fire,relief/sweep/rush/build,battery/sweep/defense/build,range/sweep/rush/build,melee/sweep/stage/build 252 > dist/matches.json
node "$league" pairs buddha+zeus,zeus+suntzu,buddha+blackbeard,bigfoot+jekyll,odysseus+jekyll 432 > dist/pairs.json
node "$league" matches column/range/dash/fire,column/sweep/dash/build,screen/range/dash/fire,screen/sweep/dash/build,melee/range/dash/defense,melee/range/dash/fire,breakaway/range/dash/fire,breakaway/sweep/dash/build,relief/range/dash/fire,relief/sweep/dash/build,random/same/dash/build,random/same/dash/defense 180 > dist/dash.json
node "$league" matches sweep/range/build/defense,relief/sweep/rush/build,battery/sweep/defense/build,melee/range/rush/defense,random/same/rush/build,random/same/build/defense,random/same/defense/rush 18 lookahead > dist/hard.json
node "$league" pairs alice+piper,lupin+buddha,nightingale+zeus,pegasus+piper,leonardo+ra 216 > dist/extremes.json
