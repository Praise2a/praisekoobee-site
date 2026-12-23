# Theory of Constraints academy: handover
Branch claude/project-thread-fbp3td (NOT main, nothing published). Source in toc-src/ (outside the deployed folder).
Brief: message cmsg_01LdHZTXPJEjQf1XEdkGo1gS86f6Spw1VN4iSUmTeMeAxa. Praise approved publishing once tested.
Plan: fork of the Jishuken engine (toc-src/engine, copied from lean-sensei/jishuken), chapter files in src/ prefixed tc-,
build into praisekoobee-github-pages/lean-sensei/theory-of-constraints/ with build/build_chapter.py (shell = live standard-work page,
see jishuken build scripts in /mnt/project-files/jishuken/build and memory /channel_private/jishuken.md).

## Done (tested only by quick scripts, no unit tests written yet)
- src/tc-sim.js: discrete-event simulator, six-station steel line, seeded, breakdowns, changeovers, blocking, scrap,
  release modes free / rate / dbr / sdbr / conwip, disruptions, buffer penetration, KPIs, Little's law check.
- src/tc-core.js: factory dataset (TOC.FACTORY), capacity plan, drum, Little, Kingman, throughput accounting, TPCM,
  LP + integer product-mix optimiser with setups, CCPM scheduler and buffers, thinking-tree logic checks, improvement actions (TOC.ACTIONS).
- tests/quick.js, tests/quick2.js: scenario tables. Story works: baseline constraint Welding ~79/day; exploit x1-x4 -> ~93;
  third cell -> Forming becomes the constraint; press brake -> next constraint is Cutting/market. Non-constraint fixes n1-n4 add nothing.

## Known issues to fix
- DBR drum load 0.95 leaves throughput ~1-2% below free-run; fine but check wording. 'elev cell3+exploit' lower than cell3 alone (DBR planning vs forming); investigate.
- Cutting shows as next constraint after press brake (Cutting relCap ~136); check order in lessons.

## Next
tests/unit.test.js; 3D view (three.js from /lean-games/vendor/three), simulator UI (modes A-H, compare, export); tools (bottleneck analyser, five-steps game,
product mix game, DBR configurator, CCPM exercise, management studio); Thinking Processes studio; 20 templates; content 10 levels;
20 activities; 200 questions; capstone; menu link on all pages + landing card + sitemap; browser tests; then merge to main.
