const HEADER_ALIASES = {
  route_name: ['route','route name','name','voie','nom de la voie','nom','boulder','problem','bloc','climb','ascent','itinerary'],
  climbed_on: ['date','climbed on','date climbed','climb date','date ascension','date de voie','date de grimpe','date de réalisation','send date'],
  crag: ['crag','area','site','climbing area','falaise','falaises','lieu','location','zona','escuela','climbing site'],
  sector: ['sector','secteur','subarea','sub area','zone','sector name','nombre secteur'],
  region: ['region','région','canton','province','state','area region'],
  country: ['country','pays','país','land'],
  grade: ['grade','difficulty','rating','cotation','degré','grado','niveau','difficulty grade'],
  discipline: ['discipline','type','category','activity type','style type'],
  attempt_count: ['attempts','tries','attempt count','number of attempts','essais','nombre essais','tentatives'],
  status: ['status','result','outcome','résultat','resultat','state','send status'],
  style: ['style','ascent style','style of ascent','type of ascent','style ascension']
};

const HEADER_LOOKUP = new Map(Object.entries(HEADER_ALIASES).flatMap(([key, values]) =>
  values.map(value => [normaliseHeader(value), key])
));

function normaliseHeader(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[_-]+/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [], value = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { value += '"'; i++; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(value.trim()); value = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(value.trim()); value = '';
      if (row.some(cell => cell !== '')) rows.push(row);
      row = [];
    } else value += char;
  }
  row.push(value.trim());
  if (row.some(cell => cell !== '')) rows.push(row);
  return rows;
}

function chooseDelimiter(text) {
  const first = text.split(/\r?\n/).filter(line => line.trim()).slice(0, 8);
  const candidates = ['\t', ';', '|', ','];
  return candidates.map(delimiter => ({
    delimiter,
    score: first.reduce((score, line) => score + Math.max(0, line.split(delimiter).length - 1), 0)
  })).sort((a,b) => b.score - a.score)[0]?.score > 0
    ? candidates.map(delimiter => ({delimiter, score:first.reduce((score,line)=>score+Math.max(0,line.split(delimiter).length-1),0)})).sort((a,b)=>b.score-a.score)[0].delimiter
    : null;
}

function parseDate(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  let year, month, day;
  let match = raw.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/);
  if (match) [,year,month,day] = match;
  else {
    match = raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})(?:\s.*)?$/);
    if (match) {
      [,day,month,year] = match;
      if (year.length === 2) year = Number(year) > 69 ? '19'+year : '20'+year;
    } else return '';
  }
  const y=Number(year), m=Number(month), d=Number(day);
  const date = new Date(Date.UTC(y,m-1,d));
  return y>=1900 && y<=2100 && date.getUTCFullYear()===y && date.getUTCMonth()===m-1 && date.getUTCDate()===d
    ? date.toISOString().slice(0,10) : '';
}

function gradeFromText(value) {
  const match = String(value ?? '').match(/(?:^|[^A-Za-z0-9])((?:[1-9][0-9]?[abc][+-]?|[VB][0-9]{1,2}))(?=$|[^A-Za-z0-9])/i);
  return match ? match[1].replace(/\s/g,'') : '';
}

function normaliseDiscipline(value) {
  const text=normaliseHeader(value);
  if (/bloc|boulder|bloque|block/.test(text) || /^v\d/.test(text)) return 'boulder';
  if (/trad|classic|classique/.test(text)) return 'trad';
  if (/multi|grande voie|multipitch/.test(text)) return 'multipitch';
  if (/indoor|salle|gym|rocodromo|rocódromo/.test(text)) return 'indoor';
  if (/sport|voie|route/.test(text)) return 'sport';
  return 'sport';
}

function normaliseStatus(value) {
  const text=normaliseHeader(value);
  if (/project|projet/.test(text)) return 'project';
  if (/repeat|repeated|repete|repetida/.test(text)) return 'repeated';
  if (/attempt|try|fall|failed|tentative|essai|not sent|non enchaine|non enchainee/.test(text)) return 'attempted';
  if (/sent|completed|encha|encad|realise|fait|ok/.test(text)) return 'completed';
  return 'completed';
}

function normaliseStyle(value) {
  const text=normaliseHeader(value);
  if (!text) return '';
  if (/onsight|on sight|a vue|a vista|flash a vue/.test(text)) return 'onsight';
  if (/flash/.test(text)) return 'flash';
  if (/redpoint|red point|apres travail|trabaj|rp|after work/.test(text)) return 'redpoint';
  if (/top rope|moulinette|tope rope|cuerda por arriba/.test(text)) return 'top_rope';
  if (/lead|en tete|de primero|lider/.test(text)) return 'lead';
  if (/boulder|bloc|bloque/.test(text)) return 'boulder';
  return 'other';
}

function normaliseCountry(region, country) {
  const explicit=String(country||'').trim();
  if (explicit) return explicit;
  const text=String(region||'');
  const code=text.match(/(?:·|,|\s)(CH|ES|FR|IT|PT|DE|AT|SI|HR|GB|US)\s*$/i)?.[1]?.toUpperCase();
  return ({CH:'Suisse',ES:'Espagne',FR:'France',IT:'Italie',PT:'Portugal',DE:'Allemagne',AT:'Autriche',SI:'Slovénie',HR:'Croatie',GB:'Royaume-Uni',US:'États-Unis'})[code] || '';
}

function fromColumns(rows) {
  const headerIndex=rows.findIndex(row => row.filter(cell => HEADER_LOOKUP.has(normaliseHeader(cell))).length >= 2 &&
    row.some(cell => HEADER_LOOKUP.get(normaliseHeader(cell)) === 'route_name'));
  if (headerIndex < 0) return null;
  const header=rows[headerIndex].map(cell=>HEADER_LOOKUP.get(normaliseHeader(cell))||'');
  const entries=[];
  let skipped=0;
  for (const row of rows.slice(headerIndex+1)) {
    if (!row.some(Boolean)) continue;
    const value=key=>{const index=header.indexOf(key);return index>=0?String(row[index]??'').trim():'';};
    const route_name=value('route_name');
    if (!route_name) { skipped++; continue; }
    const dateRaw=value('climbed_on');
    const region=value('region');
    const country=normaliseCountry(region,value('country'));
    const attempts=Number.parseInt(value('attempt_count'),10);
    const disciplineRaw=value('discipline');
    entries.push({
      route_name:route_name.slice(0,200),
      climbed_on:parseDate(dateRaw),
      crag:value('crag').slice(0,200),
      sector:value('sector').slice(0,160),
      region:region.slice(0,160),
      country,
      discipline:normaliseDiscipline(disciplineRaw),
      grade:(value('grade')||gradeFromText(route_name)).slice(0,40),
      attempt_count:Number.isInteger(attempts)&&attempts>0&&attempts<=999?attempts:1,
      status:normaliseStatus(value('status')),
      style:normaliseStyle(value('style')),
      include:true,
      duplicate:false,
      warnings:[
        !dateRaw?'Date absente : à compléter.':!parseDate(dateRaw)?'Date non reconnue : à corriger.':'',
        !value('grade')&&!gradeFromText(route_name)?'Cotation absente.':'',
        !disciplineRaw?'Discipline par défaut : voie sportive.':'',
        !value('status')?'Résultat par défaut : enchaînée.':'',
        !value('attempt_count')?'Nombre d’essais non précisé : 1 par défaut.':''
      ].filter(Boolean)
    });
  }
  return {entries,skipped,format:'tableau'};
}

function fromUnstructuredLines(text) {
  const entries=[];
  let skipped=0;
  for (const line of text.split(/\r?\n/).map(value=>value.trim()).filter(Boolean)) {
    const dateMatch=line.match(/\b(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[./-]\d{1,2}[./-](?:\d{2}|\d{4}))\b/);
    const grade=gradeFromText(line);
    if (!dateMatch || !grade) { skipped++; continue; }
    const climbed_on=parseDate(dateMatch[0]);
    const parts=line.split(/[\t|;]+/).map(part=>part.trim()).filter(Boolean);
    let route_name='';
    let crag='',sector='',region='';
    if(parts.length>=2){
      const remainder=parts.filter(part=>part!==dateMatch[0]&&!gradeFromText(part));
      route_name=remainder[0]||'';
      crag=remainder[1]||'';
      sector=remainder[2]||'';
      region=remainder[3]||'';
    } else {
      route_name=line.replace(dateMatch[0],' ').replace(grade,' ').replace(/\s+/g,' ').trim();
    }
    route_name=route_name.replace(/^[-–—|,;\s]+|[-–—|,;\s]+$/g,'');
    if(!route_name||route_name.length>200){skipped++;continue;}
    entries.push({
      route_name,climbed_on,crag:crag.slice(0,200),sector:sector.slice(0,160),region:region.slice(0,160),
      country:normaliseCountry(region,''),discipline:'sport',grade,attempt_count:1,status:'completed',style:'',
      include:true,duplicate:false,
      warnings:[!climbed_on?'Date non reconnue : à corriger.':'','Format non tabulaire : vérifier les champs détectés.','Discipline par défaut : voie sportive.','Résultat par défaut : enchaînée.'].filter(Boolean)
    });
  }
  return {entries,skipped,format:'texte libre'};
}

export function parseClimbingLogbookText(text) {
  const source=String(text??'').replace(/^\uFEFF/,'').trim();
  if(!source) return {entries:[],skipped:0,format:'vide'};
  const delimiter=chooseDelimiter(source);
  if(delimiter){
    const table=fromColumns(parseDelimited(source,delimiter));
    if(table?.entries.length) return table;
  }
  const lines=source.split(/\r?\n/);
  const tabular=fromColumns(lines.map(line=>line.split('\t')));
  if(tabular?.entries.length) return tabular;
  return fromUnstructuredLines(source);
}

let pdfLibraryPromise;
async function loadPdfLibrary() {
  if(window.pdfjsLib) return window.pdfjsLib;
  if(!pdfLibraryPromise) pdfLibraryPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload=()=>window.pdfjsLib?resolve(window.pdfjsLib):reject(new Error('Le lecteur PDF n’a pas pu être chargé.'));
    script.onerror=()=>reject(new Error('Impossible de charger le lecteur PDF. Vous pouvez copier le texte du PDF et le coller directement.'));
    document.head.append(script);
  });
  return pdfLibraryPromise;
}

let xlsxLibraryPromise;
async function loadXlsxLibrary() {
  if(window.XLSX) return window.XLSX;
  if(!xlsxLibraryPromise) xlsxLibraryPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    script.onload=()=>window.XLSX?resolve(window.XLSX):reject(new Error('Le lecteur Excel n’a pas pu être chargé.'));
    script.onerror=()=>reject(new Error('Impossible de charger le lecteur Excel. Exportez le carnet en CSV ou copiez son texte.'));
    document.head.append(script);
  });
  return xlsxLibraryPromise;
}

async function extractPdfText(file) {
  const pdfjs=await loadPdfLibrary();
  pdfjs.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  if(pdf.numPages>100) throw new Error('Le PDF dépasse la limite de 100 pages pour cette importation.');
  const allLines=[];
  for(let pageNo=1;pageNo<=pdf.numPages;pageNo++){
    const page=await pdf.getPage(pageNo);
    const content=await page.getTextContent();
    const lines=[];
    for(const item of content.items||[]){
      if(!item.str?.trim()) continue;
      const y=Number(item.transform?.[5]||0);
      let line=lines.find(candidate=>Math.abs(candidate.y-y)<3);
      if(!line){line={y,items:[]};lines.push(line);}
      line.items.push({x:Number(item.transform?.[4]||0),text:item.str});
    }
    lines.sort((a,b)=>b.y-a.y);
    for(const line of lines){line.items.sort((a,b)=>a.x-b.x);allLines.push(line.items.map(item=>item.text).join('\t'));}
  }
  const extracted=allLines.join('\n').trim();
  if(!extracted) throw new Error('Ce PDF ne contient pas de texte sélectionnable. Les PDF scannés ou les photos nécessitent une reconnaissance OCR, qui n’est pas encore disponible. Copiez le texte depuis la source ou utilisez un export CSV.');
  return extracted;
}

export async function readClimbingLogbookFile(file) {
  if(!file) throw new Error('Choisissez un fichier à importer.');
  if(file.size>15*1024*1024) throw new Error('Le fichier dépasse la limite de 15 Mo.');
  const name=String(file.name||'').toLowerCase();
  if(name.endsWith('.pdf')) return {text:await extractPdfText(file),source:'PDF'};
  if(name.endsWith('.xlsx')||name.endsWith('.xls')){
    const XLSX=await loadXlsxLibrary();
    const workbook=XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:true});
    const first=workbook.SheetNames?.[0];
    if(!first) throw new Error('Le fichier Excel ne contient aucune feuille.');
    return {text:XLSX.utils.sheet_to_csv(workbook.Sheets[first],{FS:'\t'}),source:'Excel'};
  }
  if(/\.(csv|tsv|txt|text)$/.test(name)) return {text:await file.text(),source:name.endsWith('.csv')?'CSV':name.endsWith('.tsv')?'TSV':'TXT'};
  throw new Error('Format non pris en charge. Utilisez un PDF texte, CSV, TSV, TXT ou Excel (.xlsx/.xls).');
}
