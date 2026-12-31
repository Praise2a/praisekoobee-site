# Release 10 — Engineering Lab discovery and narrow-screen correction

Preserved Virtual steel mill identity, all 13 original card descriptions, statistics course/assessment counts, launch URLs, guide directory and application independence. Cards now use source-verified screenshots from the Center; suggested level and recommended background, original guide or in-app field/Help Guide, practice objectives and relevant actual training/templates/articles are available without replacing original content. Three optional quality, reliability and manufacturing operations sequences align with the requested industrial learning progression; paths are never gates.

Directory filtering uses the existing shared catalog and discovery model; recent launches use the same validated local key as Simulation Center. Existing native save keys are detected by key name, not read or copied. Continue links open the actual native workspaces/campaigns rather than automatically importing or changing learner data. If storage/catalog is unavailable the original static directory and all 13 launch actions remain accessible.

The separate Reliability Engineering Lab overflow at 320/375 px was reproduced: intrinsic width of asset selector exceeded its container (62 px and 8 px). Scoped mobile CSS constrains that selector only; no simulation or mathematical logic modified. Existing expanded return control remains available.

## Tests

- `engineering-directory-tests.csv`: 18/18 width/theme checks, 13 card screenshots decoded, every launch/help/related link HTTP 200, category/level filter and clear, initial state, details, real MSA click/back and recent filter at four representative widths/themes; synthetic statistics save/lesson progress keys preserved.
- Narrow Reliability Engineering Lab 320, 375, 390 widths × two themes: no document overflow, actual asset selection and expanded view/return passed. Screenshots in `screenshots/eng-directory-*.webp` and `screenshots/reliability-lab-320-fixed.webp`.
- Existing source pages and games left alone except directory and one scoped Reliability Lab style/cache tag. No claim about learner-device sound or physical instrument calibration.

This isolated candidate references discovery-model.mjs supplied by Release 5; that file was copied solely for local test and is not part of this diff. Integration must follow Release 5 and re-run relevant browser smoke.
