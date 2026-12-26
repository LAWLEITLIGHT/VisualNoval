const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const bundle = fs.readFileSync(require.resolve('../../extension/index.js'), 'utf8');
const app = JSON.parse(bundle.split(';window.__VNM_APP_HTML__ = ')[1].split(';\n')[0]);
const apps = JSON.parse(bundle.split(';window.__VNM_APPS__ = ')[1].split(';\n')[0]);
const bootstrap = bundle.slice(bundle.indexOf('// Only VN'), bundle.indexOf('var HOST_CLASS', bundle.indexOf('// Only VN')));
const requests = [];
let status = 200;
const window = {
  __TAURITAVERN__: {},
  fetch: async (url, opts) => {
    requests.push([decodeURIComponent(url), opts]);
    return status === 200 ? new Response(new Uint8Array([73,68,51])) :
      new Response(JSON.stringify({message:'denied'}), {status});
  },
  Blob, URL: {createObjectURL: () => 'blob:ok'}
};
const fetchBefore = window.fetch;
vm.runInNewContext(bootstrap, {window, AbortController, Response, setTimeout, clearTimeout});
assert.equal(window.fetch, fetchBefore);
const settings = {fishApiKey:'mock',fishModel:'s3-pro-free'};
const env = {TOP:window, sbS:settings, cfg:{}, _vtCachePut(){}};
vm.runInNewContext(app.slice(app.indexOf('function _fishOfficialModels'),app.indexOf('function _vtPlay(')),env);
const models = env._fishOfficialModels('name: model\n  schema:\n    enum:\n      - s1\n      - s3-pro\n      - s3-pro-free\n    title: Model');
assert.equal(models[0],'s3-pro-free');
assert.throws(()=>env._fishOfficialModels('<html>'));
for (const item of apps.filter(x=>/phone-call|radio/.test(x.id))) {
  new Function(item.pageCode);
  assert.ok(item.pageCode.includes('TOP.VNM_FishTauri'));
  if(item.id.includes('radio')){
    const page=item.pageCode;
    vm.runInNewContext(page.slice(page.indexOf('function _ttsOnceFish'),page.indexOf('function _parseSaySegments')),env);
  }
}
const classes = new Set();
const ui = {show:false, hide:true, showLauncher:()=>ui.show,hideBodyOn:()=>ui.hide,
  document:{body:{classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)}}},
  preserveChatScroll:fn=>fn()};
vm.runInNewContext(bundle.slice(bundle.lastIndexOf('function applyHideBody()'),bundle.lastIndexOf('function removeLaunchers()')),ui);
ui.applyHideBody();
assert.deepEqual([...classes],['vnm-no-launcher']);
ui.show=true; ui.applyHideBody();
assert.deepEqual([...classes],['vnm-hidebody-on']);
ui.hide=false;ui.applyHideBody();assert.equal(classes.size,0);
(async()=>{
  await new Promise((ok,fail)=>env._vtRequestFish(settings,'voice',1,'abc','cache',(err,url)=>err?fail(err):ok(url)));
  await new Promise((ok,fail)=>env._ttsOnceFish('abc',{fishVoiceId:'voice'},ok,fail));
  assert.equal(requests.length,2);
  for(const [url,opts] of requests){
    assert.equal(url,'/proxy/https://api.fish.audio/v1/tts');
    assert.equal(opts.headers.model,'s3-pro-free');
    assert.equal(opts.headers.Authorization,'Bearer mock');
    assert.equal(JSON.parse(opts.body).reference_id,'voice');
    assert.equal(JSON.parse(opts.body).text,'abc');
  }
  status=401;
  await assert.rejects(window.VNM_FishTauri('mock','s3-pro-free',{}),/401.*denied/);
  console.log('PASS TauriTavern Fish Audio and launcher');
})().catch(err=>{console.error(err);process.exitCode=1});
