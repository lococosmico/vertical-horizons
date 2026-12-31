import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CAPACITY_AXES, buildCapabilityMapModel, renderCapabilityMap } from '../src/my-progress/capability-map.js';

const physicalResults = [
  { test_id:'half-crimp-20mm', result_value:48, result_unit:'kg', bodyweight_kg:70, assessed_on:'2026-12-20', side:'right', conditions:'20 mm half-crimp' },
  { test_id:'half-crimp-20mm', result_value:44, result_unit:'kg', bodyweight_kg:70, assessed_on:'2026-12-20', side:'left', conditions:'20 mm half-crimp' },
  { test_id:'puissance-traction-slap', result_value:38, result_unit:'cm', assessed_on:'2026-12-19', conditions:'dominant arm' }
];

const reflections = [
  {
    questionnaire_version:'vh-technique-self-assessment-1.0',
    assessed_on:'2026-12-19',
    scores:{
      'technique-support-base':4,
      'technique-transitions':3,
      'technique-coordination':4,
      'technique-movement-solutions':2,
      'technique-tactics':3
    }
  },
  {
    questionnaire_version:'vh-mental-checkin-1.0',
    assessed_on:'2026-12-18',
    scores:{
      'mental-confidence':3,
      'mental-focus':4,
      'mental-apprehension':2,
      'mental-pressure':3,
      'mental-recovery':4
    }
  },
  {
    questionnaire_version:'vh-safety-self-assessment-1.0',
    assessed_on:'2026-12-20',
    scores:{'safety-indoor-second':3,'safety-indoor-belay-second':2,'safety-outdoor-lead':1}
  }
];

const goals = [
  { capacity_key:'finger-max', target_value:70, status:'in_progress', title:'Force doigts · objectif' },
  { capacity_key:'technique-support-base', target_level:5, status:'in_progress', title:'Précision des appuis' },
  { capacity_key:'mental-confidence', target_level:4, status:'not_started', title:'Confiance en tête' },
  { capacity_key:'climbing-endurance', target_value:360, status:'achieved', title:'Ancien objectif atteint' }
];

test('capability map has six physical, five movement-technique and five mental axes',()=>{
  assert.equal(CAPACITY_AXES.length,16);
  assert.equal(CAPACITY_AXES.filter(axis=>axis.group==='physical').length,6);
  assert.equal(CAPACITY_AXES.filter(axis=>axis.group==='technique').length,5);
  assert.equal(CAPACITY_AXES.filter(axis=>axis.group==='mental').length,5);
  assert.equal(new Set(CAPACITY_AXES.map(axis=>axis.key)).size,16);
});

test('physical measurements are normalised only against personal numeric targets',()=>{
  const axes=buildCapabilityMapModel({results:physicalResults,reflections,goals});
  const fingers=axes.find(axis=>axis.key==='finger-max');
  assert.equal(fingers.current.raw,44,'the weaker same-day side is used');
  assert.equal(fingers.current.bodyweight,70);
  assert.equal(fingers.current.pairedSides,true);
  assert.equal(fingers.target.raw,70);
  assert.ok(Math.abs(fingers.currentValue - (44/70*100/70*5))<0.0001);
  assert.equal(fingers.targetValue,5);

  const power=axes.find(axis=>axis.key==='upper-power');
  assert.equal(power.current.raw,38);
  assert.equal(power.currentValue,null,'no personal target means no radar score');
  assert.equal(power.targetValue,null,'the physical score stays unscaled without a personal target');
  assert.equal(power.currentValue,null);

  const endurance=axes.find(axis=>axis.key==='climbing-endurance');
  assert.equal(endurance.targetValue,null,'achieved goals are not active target lines');
  assert.equal(endurance.currentValue,null);
});

test('technical and mental axes use separate self-assessment scales, not physical test scores',()=>{
  const axes=buildCapabilityMapModel({results:physicalResults,reflections,goals});
  const footwork=axes.find(axis=>axis.key==='technique-support-base');
  assert.equal(footwork.currentValue,4);
  assert.equal(footwork.targetValue,5);
  assert.equal(footwork.current.value,4);

  const confidence=axes.find(axis=>axis.key==='mental-confidence');
  assert.equal(confidence.currentValue,3);
  assert.equal(confidence.targetValue,4);
  assert.equal(confidence.current.value,3);
});

test('missing tests, self-assessments and goals remain missing rather than fabricated',()=>{
  const axes=buildCapabilityMapModel();
  assert.equal(axes.length,16);
  assert.ok(axes.every(axis=>axis.current===null));
  assert.ok(axes.every(axis=>axis.currentValue===null));
  assert.ok(axes.every(axis=>axis.targetValue===null));
  const physical=buildCapabilityMapModel({results:physicalResults}).find(axis=>axis.key==='finger-max');
  assert.ok(physical.current,'the actual raw measurement is retained');
  assert.equal(physical.currentValue,null,'it is not silently converted to a 0-5 score');
});

test('the homepage radar separates current results from goals and keeps safety separate',()=>{
  const html=renderCapabilityMap({results:physicalResults,reflections,goals});
  assert.match(html,/La carte de mes capacités/);
  assert.match(html,/État actuel/);
  assert.match(html,/Objectifs personnels/);
  assert.match(html,/capability-map-history-legend/);
  assert.match(html,/<polyline points=/);
  assert.match(html,/capability-target-stem/);
  assert.match(html,/capability-dot capability-targetValue/);
  assert.match(html,/Sécurité & autonomie/);
  assert.match(html,/3\/26 compétences auto-positionnées/);
  assert.match(html,/Ce radar n’est pas une note globale/);
  assert.match(html,/sans percentile/);
});

test('physical raw values stay visible in the detail list even before a target exists',()=>{
  const html=renderCapabilityMap({results:physicalResults});
  assert.match(html,/44 kg · 70 kg/);
  assert.match(html,/Ajoutez un objectif chiffré/);
  assert.doesNotMatch(html,/capability-link-currentValue/);
});

test('My Progress home reads only the signed-in owner data and goals can set a personal capacity target', async () => {
  const source = await readFile(new URL('../src/my-progress/main.js', import.meta.url), 'utf8');
  assert.match(source, /from\('training_test_results'\)[\s\S]{0,220}\.eq\('user_id',currentSession\.user\.id\)/);
  assert.match(source, /from\('training_self_assessments'\)[\s\S]{0,240}\.eq\('user_id',currentSession\.user\.id\)/);
  assert.match(source, /renderCapabilityMap\(\{results:trainingResultsResult\.data\|\|\[\],reflections:trainingAssessmentsResult\.data\|\|\[\],goals\}\)/);
  assert.match(source, /name="capacity_key"/);
  assert.match(source, /name="target_value"/);
  assert.match(source, /name="target_level"/);
  assert.match(source, /data\.capacity_key=axis\?\.key\|\|null/);
  assert.match(source, /data\.target_value=axis\?\.group==='physical'/);
  assert.match(source, /data\.target_level=\['mental','technique'\]\.includes\(axis\?\.group\)/);
  assert.match(source, /previousCapacityKey/);
});
