export const CAPACITY_AXES = [
  { key:'finger-max', code:'P1', group:'physical', label:'Force maximale des doigts', short:'Force doigts', targetUnit:'% poids corporel', testId:'half-crimp-20mm', resultUnit:'kg', relativeToBodyweight:true, evidence:'Spécifique · fiabilité élevée; validité dépend de la méthode et du niveau.' },
  { key:'finger-endurance', code:'P2', group:'physical', label:'Endurance intermittente des doigts', short:'Endurance doigts', targetUnit:'cycles', testId:'doigts-endurance-intermittente', resultUnit:'cycles', evidence:'Spécifique · variantes intermittentes étudiées; protocole et critère d’arrêt à fixer.' },
  { key:'pulling-endurance', code:'P3', group:'physical', label:'Endurance de traction', short:'Tractions', targetUnit:'répétitions', testId:'tractions-strictes', resultUnit:'répétitions', evidence:'Force-endurance du haut du corps · bon appui dans la littérature.' },
  { key:'upper-power', code:'P4', group:'physical', label:'Puissance de traction spécifique', short:'Puissance', targetUnit:'cm', testId:'puissance-traction-slap', resultUnit:'cm', evidence:'Power slap · bonne fiabilité rapportée; association au niveau variable.' },
  { key:'climbing-endurance', code:'P5', group:'physical', label:'Endurance spécifique en escalade', short:'Endurance escalade', targetUnit:'secondes', testId:'endurance-escalade-circuit', resultUnit:'secondes', evidence:'Circuit/treadwall prometteur; standardisation et fiabilité terrain limitées.' },
  { key:'climbing-flexibility', code:'P6', group:'physical', label:'Mobilité spécifique · rock-over', short:'Rock-over', targetUnit:'cm', testId:'roct-flexibilite-escalade', resultUnit:'cm', evidence:'ROCT · fiabilité élevée, validité modérée; mesure aussi influencée par la force.' },
  { key:'technique-support-base', code:'T1', group:'technique', label:'Base de soutien et précision des appuis', short:'Appuis', targetUnit:'niveau / 5', scoreKey:'technique-support-base', evidence:'Dimension inspirée des catégories CM-PAT; auto-évaluation VH non validée.' },
  { key:'technique-transitions', code:'T2', group:'technique', label:'Transitions et fluidité', short:'Fluidité', targetUnit:'niveau / 5', scoreKey:'technique-transitions', evidence:'Dimension inspirée des catégories CM-PAT; auto-évaluation VH non validée.' },
  { key:'technique-coordination', code:'T3', group:'technique', label:'Coordination globale', short:'Coordination', targetUnit:'niveau / 5', scoreKey:'technique-coordination', evidence:'Dimension inspirée des catégories CM-PAT; auto-évaluation VH non validée.' },
  { key:'technique-movement-solutions', code:'T4', group:'technique', label:'Répertoire de solutions gestuelles', short:'Répertoire', targetUnit:'niveau / 5', scoreKey:'technique-movement-solutions', evidence:'Dimension inspirée des catégories CM-PAT; auto-évaluation VH non validée.' },
  { key:'technique-tactics', code:'T5', group:'technique', label:'Lecture, tactique et gestion des repos', short:'Tactique', targetUnit:'niveau / 5', scoreKey:'technique-tactics', evidence:'Dimension inspirée des catégories CM-PAT; auto-évaluation VH non validée.' },
  { key:'mental-confidence', code:'M1', group:'mental', label:'Confiance perçue', short:'Confiance', targetUnit:'niveau / 5', scoreKey:'mental-confidence', evidence:'Auto-évaluation VH non validée psychométriquement; pas de diagnostic.' },
  { key:'mental-focus', code:'M2', group:'mental', label:'Concentration', short:'Concentration', targetUnit:'niveau / 5', scoreKey:'mental-focus', evidence:'Auto-évaluation VH non validée psychométriquement; pas de diagnostic.' },
  { key:'mental-apprehension', code:'M3', group:'mental', label:'Gestion de l’appréhension', short:'Appréhension', targetUnit:'niveau / 5', scoreKey:'mental-apprehension', evidence:'Auto-évaluation VH non validée psychométriquement; pas de diagnostic.' },
  { key:'mental-pressure', code:'M4', group:'mental', label:'Gestion de la pression', short:'Pression', targetUnit:'niveau / 5', scoreKey:'mental-pressure', evidence:'Auto-évaluation VH non validée psychométriquement; pas de diagnostic.' },
  { key:'mental-recovery', code:'M5', group:'mental', label:'Récupération mentale après un essai', short:'Récupération', targetUnit:'niveau / 5', scoreKey:'mental-recovery', evidence:'Auto-évaluation VH non validée psychométriquement; pas de diagnostic.' }
];

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const byDateDesc = (a,b) => String(b.assessed_on || b.date || '').localeCompare(String(a.assessed_on || a.date || ''));
const toNumber = value => Number.isFinite(Number(value)) ? Number(value) : null;
const nice = value => Number.isInteger(value) ? String(value) : Number(value).toFixed(1);

function latestPhysicalResult(results, axis) {
  const entries = (results || []).filter(row => row.test_id === axis.testId || row.testId === axis.testId).sort(byDateDesc);
  if (!entries.length) return null;
  const latestDate = entries[0].assessed_on || entries[0].date;
  const sameDay = entries.filter(row => (row.assessed_on || row.date) === latestDate);
  const converted = sameDay.map(row => {
    const raw = toNumber(row.result_value ?? row.value);
    if (raw === null) return null;
    if (axis.relativeToBodyweight) {
      const bodyweight = toNumber(row.bodyweight_kg ?? row.bodyweight);
      if (!bodyweight || bodyweight <= 0) return null;
      return { value: raw / bodyweight * 100, raw, unit:row.result_unit || row.unit || axis.resultUnit, bodyweight, side:row.side || '', date:latestDate, conditions:row.conditions || '' };
    }
    return { value:raw, raw, unit:row.result_unit || row.unit || axis.resultUnit, side:row.side || '', date:latestDate, conditions:row.conditions || '' };
  }).filter(Boolean);
  if (!converted.length) return null;
  const selected = converted.length > 1 ? converted.reduce((a,b)=>a.value<=b.value?a:b) : converted[0];
  return { ...selected, pairedSides:converted.length > 1 };
}

function latestScore(reflections, version, key) {
  const latest = (reflections || []).filter(row => row.questionnaire_version === version || row.questionnaireVersion === version).sort(byDateDesc)[0];
  if (!latest) return null;
  const value = toNumber((latest.scores || {})[key]);
  return value === null || value < 1 || value > 5 ? null : { value, date:latest.assessed_on || latest.date };
}

export function buildCapabilityMapModel({ results=[], reflections=[], goals=[] } = {}) {
  const activeGoals = (goals || []).filter(goal => ['not_started','in_progress'].includes(goal.status) && goal.capacity_key);
  return CAPACITY_AXES.map(axis => {
    const goal = activeGoals.find(item => item.capacity_key === axis.key) || null;
    let current = null;
    let target = null;
    if (axis.group === 'physical') {
      current = latestPhysicalResult(results, axis);
      const targetValue = toNumber(goal?.target_value);
      if (targetValue !== null && targetValue > 0) {
        target = { value:5, raw:targetValue, unit:axis.targetUnit, goalTitle:goal.title };
        if (current) current.progress = Math.max(0,Math.min(5,current.value / targetValue * 5));
      }
    } else {
      const version = axis.group === 'mental' ? 'vh-mental-checkin-1.0' : 'vh-technique-self-assessment-1.0';
      current = latestScore(reflections, version, axis.scoreKey);
      const level = toNumber(goal?.target_level);
      if (level !== null && level >= 1 && level <= 5) target = { value:level, raw:level, unit:'/5', goalTitle:goal.title };
    }
    return {
      ...axis,
      currentValue:current ? (axis.group === 'physical' ? (target ? current.progress : null) : current.value) : null,
      current,
      targetValue:target?.value ?? null,
      target
    };
  });
}

function point(index, value, count, centerX, centerY, radius) {
  const angle = -Math.PI / 2 + index * Math.PI * 2 / count;
  const r = radius * Math.max(0,Math.min(5,Number(value)||0)) / 5;
  return [centerX + Math.cos(angle)*r, centerY + Math.sin(angle)*r];
}
function pathSegments(axes, property, cx, cy, radius) {
  const count = axes.length, values = axes.map(axis => axis[property]);
  return axes.map((axis,index) => {
    const next = (index + 1) % count;
    if (values[index] === null || values[index] === undefined || values[next] === null || values[next] === undefined) return '';
    const a = point(index,values[index],count,cx,cy,radius), b = point(next,values[next],count,cx,cy,radius);
    return '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" class="capability-link capability-'+property+'"/>';
  }).join('');
}
function dots(axes, property, cx, cy, radius) {
  return axes.map((axis,index) => {
    const value = axis[property];
    if (value === null || value === undefined) return '';
    const p = point(index,value,axes.length,cx,cy,radius);
    const tooltip = property === 'currentValue'
      ? (axis.group === 'physical'
        ? axis.short+': '+nice(axis.current.raw)+' '+axis.current.unit+(axis.current.bodyweight?' · '+nice(axis.current.bodyweight)+' kg':'')+(axis.current.pairedSides?' · côté le plus faible du jour':'')+(axis.target?' · '+nice(axis.currentValue/5*100)+' % de la cible':'')
        : axis.short+': '+nice(value)+'/5 · auto-évaluation')
      : axis.short+': objectif '+nice(axis.target.raw)+' '+axis.target.unit;
    return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="5" class="capability-dot capability-'+property+'"><title>'+esc(tooltip)+'</title></circle>';
  }).join('');
}

function targetStems(axes,cx,cy,radius) {
  return axes.map((axis,index) => {
    if (axis.targetValue === null || axis.targetValue === undefined) return '';
    const p=point(index,axis.targetValue,axes.length,cx,cy,radius);
    return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" class="capability-target-stem"/>';
  }).join('');
}
function grid(cx,cy,radius,count) {
  const rings = [1,2,3,4,5].map(level => {
    const pts = Array.from({length:count},(_,index)=>point(index,level,count,cx,cy,radius).map(n=>n.toFixed(1)).join(',')).join(' ');
    return '<polygon points="'+pts+'" class="capability-grid-ring"/>';
  }).join('');
  const axes = Array.from({length:count},(_,index)=>{
    const p=point(index,5,count,cx,cy,radius);
    return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" class="capability-grid-axis"/>';
  }).join('');
  return rings+axes;
}

function axisRows(axes) {
  return axes.map(axis=>{
    const current = axis.current
      ? axis.group==='physical'
        ? nice(axis.current.raw)+' '+axis.current.unit+(axis.current.bodyweight?' · '+nice(axis.current.bodyweight)+' kg':'')
        : nice(axis.current.value)+'/5 · auto-évaluation'
      : 'Pas encore évalué';
    const target = axis.target
      ? nice(axis.target.raw)+' '+axis.target.unit+' · '+axis.target.goalTitle
      : 'Aucun objectif associé';
    const detail = axis.group==='physical' && !axis.target && axis.current
      ? 'Ajoutez un objectif chiffré pour positionner cette mesure sur le radar.'
      : axis.evidence;
    return '<li><span class="capability-axis-code">'+axis.code+'</span><div><strong>'+esc(axis.label)+'</strong><small>'+esc(current)+'</small><small class="capability-target-copy">'+esc(target)+'</small><p>'+esc(detail)+'</p></div></li>';
  }).join('');
}

function assessmentDate(row) {
  const value = row?.assessed_on || row?.created_at || '';
  return value ? String(value).slice(0,10) : '';
}
function historyPolygon(axes, color, opacity, cx, cy, radius) {
  const valid=axes.map((axis,index)=>({axis,index,value:axis.currentValue}))
    .filter(item=>item.value!==null&&item.value!==undefined);
  if(!valid.length)return '';
  const points=valid.map(item=>point(item.index,item.value,axes.length,cx,cy,radius)
    .map(n=>n.toFixed(1)).join(',')).join(' ');
  const dots=valid.map(item=>{
    const p=point(item.index,item.value,axes.length,cx,cy,radius);
    return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.2" fill="'+color+'" opacity="'+opacity+'"/>';
  }).join('');
  const line=valid.length>1?'<polyline points="'+points+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-opacity="'+opacity+'" stroke-linecap="round" stroke-linejoin="round"/>':'';
  return line+dots;
}
export function renderCapabilityMap({ results=[], reflections=[], goals=[] } = {}) {
  const axes = buildCapabilityMapModel({results,reflections,goals});
  const cx=360,cy=285,radius=190;
  const currentCount=axes.filter(a=>a.current!==null).length;
  const goalCount=axes.filter(a=>a.targetValue!==null).length;
  const groups=[['physical','PHYSIQUE'],['technique','TECHNIQUE'],['mental','MENTAL']];
  const groupCards=groups.map(([group,title])=>'<section class="capability-axis-group capability-'+group+'"><h3>'+title+'</h3><ul>'+axisRows(axes.filter(axis=>axis.group===group))+'</ul></section>').join('');
  const rings=grid(cx,cy,radius,axes.length);
  const targetLines=pathSegments(axes,'targetValue',cx,cy,radius);
  const targetRays=targetStems(axes,cx,cy,radius);
  const targetDots=dots(axes,'targetValue',cx,cy,radius);
  const labels=axes.map((axis,index)=>{
    const p=point(index,5,axes.length,cx,cy,radius+26);
    return '<text x="'+p[0].toFixed(1)+'" y="'+(p[1]+3).toFixed(1)+'" class="capability-code capability-code-'+axis.group+'" text-anchor="middle">'+axis.code+'</text>';
  }).join('');
  const dates=[...new Set([...(results||[]),...(reflections||[])].map(assessmentDate).filter(Boolean))].sort().slice(-10);
  const palette=['#aeb9b0','#9eaea3','#8da394','#7b9989','#6c907e','#5c866f','#4e7e67','#40765f','#326e58','#245f4c'];
  const history=dates.map((date,index)=>{
    const snapshotResults=(results||[]).filter(row=>assessmentDate(row)<=date);
    const snapshotReflections=(reflections||[]).filter(row=>assessmentDate(row)<=date);
    const snapshot=buildCapabilityMapModel({results:snapshotResults,reflections:snapshotReflections,goals});
    const opacity=.32+(index/Math.max(1,dates.length-1))*.58;
    return historyPolygon(snapshot,palette[index],opacity,cx,cy,radius);
  }).join('');
  const historyLegend=dates.map((date,index)=>{
    const age=dates.length-1-index;
    const label=age===0?'Dernière':age===1?'Précédente':new Intl.DateTimeFormat('fr-CH',{day:'2-digit',month:'2-digit',year:'2-digit',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
    return '<span><i style="background:'+palette[index]+'"></i>'+label+'</span>';
  }).reverse().join('');
  const status=currentCount===0
    ? 'Commencez par renseigner un test physique ou une auto-évaluation technique/mentale. Les axes physiques ne sont affichés qu’une fois un objectif chiffré défini.'
    : currentCount+' axes avec une donnée actuelle · '+goalCount+' objectifs de capacité définis.';
  const latestSafety=(reflections||[]).filter(row=>(row.questionnaire_version||row.questionnaireVersion)==='vh-safety-self-assessment-1.0').sort(byDateDesc)[0];
  const safetyCount=latestSafety?Object.entries(latestSafety.scores||{}).filter(([key,value])=>key.startsWith('safety-')&&value!=='not_assessed'&&value!==''&&value!==null).length:0;
  return '<section class="capability-map-card" id="climber-capability-map"><div class="capability-map-heading"><div><p class="capability-kicker">MY PROGRESS · PROFIL DU GRIMPEUR</p><h2>La carte de mes capacités</h2><p>Physique · technique · mental, réunis sur une même toile.</p></div><span class="capability-map-count">'+currentCount+'/16</span></div><div class="capability-map-legend"><span><i class="capability-legend-current"></i> État actuel</span><span><i class="capability-legend-target"></i> Objectifs personnels</span></div><div class="capability-map-history-legend">'+(historyLegend||'<span>Aucune évaluation enregistrée</span>')+'</div><div class="capability-map-visual"><svg viewBox="0 0 720 570" role="img" aria-label="Radar de progression montrant jusqu’aux dix dernières évaluations, de la plus ancienne à la plus récente">'+rings+history+targetLines+targetRays+targetDots+labels+'</svg><div class="capability-map-scale"><span>5 · objectif atteint</span><span>1 · repère initial</span></div></div><p class="capability-map-status">'+esc(status)+'</p><p class="capability-map-caveat">Chaque contour correspond à une date d’évaluation. Les couleurs les plus soutenues représentent les évaluations les plus récentes. Ce radar n’est pas une note globale ni un classement. Les axes physiques sont rapportés à votre propre cible chiffrée (5 = cible atteinte), sans percentile. Les axes techniques et mentaux viennent d’auto-évaluations sur 5, non validées comme tests objectifs.</p><div class="capability-map-groups">'+groupCards+'</div><div class="capability-safety-strip"><strong>Sécurité & autonomie</strong><span>'+safetyCount+'/26 compétences auto-positionnées dans la dernière matrice.</span><a href="?view=training-safety">Ouvrir la matrice →</a></div><div class="capability-map-actions"><a href="?view=training-tests">Tests physiques</a><a href="?view=training-technique">Auto-évaluation technique</a><a href="?view=training-reflection">Auto-évaluation mentale</a><a href="?view=goals">Définir un objectif de capacité</a></div></section>';
}
