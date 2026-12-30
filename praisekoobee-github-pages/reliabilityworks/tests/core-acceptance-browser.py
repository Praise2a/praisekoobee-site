from playwright.sync_api import sync_playwright
import sys,json
url=sys.argv[1];browser=sys.argv[2] if len(sys.argv)>2 else '/usr/bin/chromium'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1440,'height':900})
 page.set_default_timeout(15000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept())
 page.goto(url,wait_until='domcontentloaded')
 nav=lambda name:page.locator('nav button[data-v="'+name+'"]').click()
 act=lambda name:page.locator('[data-a="'+name+'"]').first.click()
 nav('Asset register');page.wait_for_selector('#rwName')
 oem={'schema':'rw-oem-1','manufacturer':page.input_value('#rwManufacturer'),'model':page.input_value('#rwModel'),'serial':page.input_value('#rwSerial'),'documentTitle':'Learner reference sheet','documentReference':'TRAINING-REF-001','revision':'A','issuedDate':'2025-11-02','source':'Imported learner exercise','limits':[{'measurement':'temperature','unit':'°C','direction':'max','value':55}]}
 page.set_input_files('#rwOemFile',{'name':'training-oem.json','mimeType':'application/json','buffer':json.dumps(oem).encode()})
 act('coreOemImport');page.wait_for_function("document.querySelector('#page').textContent.includes('TRAINING-REF-001')")
 act('coreOemApprove');page.wait_for_function("document.querySelector('#page').textContent.includes('Training application approved')")
 cal={'schema':'rw-calibration-1','records':[{'instrumentId':'TR-X','measurement':'temperature','unit':'°C','referenceValue':60,'observedValue':61,'tolerance':2,'referenceStandard':'Training reference','certificateReference':'CAL-EX-1','checkedHour':0,'validHours':24,'engineer':'Learner review'}]}
 page.set_input_files('#rwCalibrationFile',{'name':'training-cal.json','mimeType':'application/json','buffer':json.dumps(cal).encode()})
 act('coreCalImport');page.wait_for_function("document.querySelector('#page').textContent.includes('CAL-EX-1')")
 act('coreCalApprove')
 nav('Inspections');page.wait_for_selector('#Every')
 assert '55 °C' in page.locator('#page').inner_text()
 nav('Stores');page.locator('summary').filter(has_text='Register or import custom catalog').click();page.wait_for_selector('#whSKU')
 page.fill('#whSKU','TRAINING-DRIVE-1');page.select_option('#whPart','1');page.fill('#whName','Learner drive assembly');page.fill('#whManufacturer','Learner vendor');page.fill('#whModel','DRW1');page.fill('#whSource','Training catalog record');page.fill('#whPrice','500');page.fill('#whLead','1')
 # Inputs are in details and require the disclosure to open first.
 act('coreWhRegister')
 page.select_option('#whTagSKU','TRAINING-DRIVE-1');page.fill('#whSerial','SER-TEST-001');page.fill('#whSerialSource','Training stock count');act('coreWhIdentify')
 page.wait_for_function("document.querySelector('#page').textContent.includes('SER-TEST-001')")
 page.select_option('#whUnit','SER-TEST-001');page.fill('#whMoveBin','BIN-TEST');act('coreWhTransfer')
 assert 'BIN-TEST' in page.locator('#page').inner_text()
 page.select_option('#whOrderSKU','TRAINING-DRIVE-1');page.fill('#whOrderQty','2');act('coreWhRequisition');act('coreWhApprovePurchase')
 page.uncheck('#interrupt');page.select_option('#span','1');page.click('#advance')
 page.wait_for_selector('#whAccepted1');page.fill('#whAccepted1','1');page.fill('#whReceiptEvidence1','Training receipt: accepted one and rejected one.');act('coreWhReleaseReceipt')
 assert 'Partially rejected' in page.locator('#page').inner_text()
 nav('Work orders');act('request')
 nav('Planner');page.wait_for_selector('#rwLevelHours');page.fill('#rwLevelHours','8');act('coreLevelPreview')
 page.wait_for_selector('#rwLevelResults')
 assert 'Objective' in page.locator('#rwLevelResults').inner_text() and 'lower bound' in page.locator('#rwLevelResults').inner_text()
 page.screenshot(path='/tmp/rw-core-optimizer-preview.png',full_page=False)
 page.set_viewport_size({'width':390,'height':844})
 for name in ['Asset register','Inspections','Stores','Planner']:
  nav(name);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
 assert not errors,errors
 print('Core acceptance browser: OEM/calibration import, live limit application, serialized SKU tagging, transfer, optimizer metrics, mobile no overflow PASS',flush=True)
 b.close()
