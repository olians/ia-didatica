import os,json
from playwright.sync_api import sync_playwright
routes=['/','/ferramentas/','/professores/','/ferramentas/cobrir-dados/','/ferramentas/corrige-facil/','/estudio/']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['BROWSER_EXECUTABLE'],args=['--no-sandbox'])
 for route in routes:
  c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
  q=c.new_page(); cd=c.new_cdp_session(q); cd.send('Network.enable');cd.send('Network.setCacheDisabled',{'cacheDisabled':True});cd.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':200000,'uploadThroughput':93750,'connectionType':'cellular4g'});cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
  q.add_init_script("window.lcp=0;new PerformanceObserver(list=>{for(const e of list.getEntries())window.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})")
  q.goto(os.environ.get('SITE_URL','http://127.0.0.1:8765')+route);q.wait_for_timeout(300)
  result=q.evaluate('''()=>{const n=performance.getEntriesByType('navigation')[0], resources=performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin));return {route:location.pathname,bytes:n.transferSize+resources.reduce((a,r)=>a+r.transferSize,0),requests:resources.length+1,lcp:Math.round(window.lcp),load:Math.round(n.loadEventEnd)}}''')
  print(json.dumps(result),flush=True);assert result['bytes'] < 300000, result;c.close()
 b.close()
