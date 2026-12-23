for t in pk-plant lb-line oee-week wf-bay jd-line sw-cell fs-walk vm-flow kz-floor jk-line; do echo -n "$t: "; NODE_PATH=$(npm root -g) node $t.e2e.js https://praisekoobee.com 2>&1 | tail -1; done
