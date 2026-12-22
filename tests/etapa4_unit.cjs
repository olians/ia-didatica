// No DOM or dependencies required. Run from the repository root.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const context = vm.createContext({});
const run = code => vm.runInContext(code, context);
for (const name of ['dida/missions.js','site/competencias.js']) run(fs.readFileSync(name,'utf8'));
assert.equal(run('missions.length'),3);
assert.equal(run('new Set(missions.map(m=>m.id)).size'),3);
assert.equal(run('missions.every(m=>m.practice[1].startsWith("/"))'),true);
for (let mode=0; mode<3; mode++) {
  const length=2+mode*2;
  assert.equal(run(`testSets[${mode}].every(i=>i>=${length})`),true, 'Treino separado do teste');
  assert.equal(run(`testSets[${mode}].every(i=>nearestPrediction(Array.from({length:${length}},(_,j)=>j%2),i).correct)`),true);
}
assert.equal(run('nearestPrediction([0,0,0,1],5).label'),0);
assert.equal(run('nearestPrediction([0,1,0,1],5).label'),1);
assert.equal(run('nearestPrediction([0,1,0,1],5).neighbor'),1);
assert.equal(run('competencyQuestions.length'),6);
assert.equal(run('new Set(competencyQuestions.map(q=>q.id)).size'),6);
assert.equal(run('evaluateCompetencies(new Map()).filter(r=>r.correct).length'),0);
assert.equal(run('evaluateCompetencies(new Map(competencyQuestions.map(q=>[q.id,String(q.correct)]))).filter(r=>r.correct).length'),6);
assert.equal(run('evaluateCompetencies(new Map(competencyQuestions.map(q=>[q.id,"3"]))).every(r=>!r.correct)'),true);
assert.equal(run('evaluateCompetencies(new Map(competencyQuestions.slice(0,5).map(q=>[q.id,String(q.correct)])))[0].q.id'),'autoria');
const rows=JSON.parse(run('JSON.stringify(competencyQuestions)'));
const missionsData=JSON.parse(run('JSON.stringify(missions)'));
for(const q of rows) {
 const route=q.practice.split('#')[0]||'/laboratorio/';
 assert.ok(fs.existsSync(route.slice(1)+'index.html'),route);
 if(q.game) assert.ok(missionsData.some(m=>q.game==='/dida/#'+m.id),q.game);
}
console.log('OK · seis competências, recomendações, IDs e predições em três dificuldades');
