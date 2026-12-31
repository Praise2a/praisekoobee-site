// Optional compatibility for existing Node browser tests when a managed
// Chromium executable is provided as BROWSER. No production imports.
const {chromium}=require('playwright');
const launch=chromium.launch.bind(chromium);
if(process.env.BROWSER) chromium.launch=(options={})=>launch({...options,executablePath:process.env.BROWSER,args:['--no-sandbox','--disable-webgl',...(options.args||[])]});
