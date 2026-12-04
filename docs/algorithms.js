// All ranges are half-open. Strict descending runs preserve stable ties.
export function* detect(a, reverse = false) {
  const runs = [];
  for (let s = 0; s < a.length;) {
    let e = s + 1;
    const d = e < a.length && a[e] < a[s] ? -1 : 1;
    while (e < a.length && (d === -1 ? a[e] < a[e-1] : a[e] >= a[e-1])) e++;
    const run = {s,e,d};
    yield {kind:'detect', runs:[...runs,run], active:[s,e-1]};
    if (reverse && d === -1) {
      for (let i=s,j=e-1;i<j;i++,j--) [a[i],a[j]]=[a[j],a[i]];
      run.d=1;
      yield {kind:'reverse',runs:[...runs,run],active:[s,e-1]};
    }
    runs.push(run); s=e;
  }
  return runs;
}

// Cached tournament winners: update only the winning leaf's ancestors.
function* merge(a, runs, stats) {
  const cursors=runs.map(r=>r.d===1?r.s:r.e-1);
  const valid=i=>i>=0 && cursors[i]>=runs[i].s && cursors[i]<runs[i].e;
  let size=1; while(size<runs.length) size*=2;
  const tree=Array(size*2).fill(-1);
  const winner=(i,j)=>{
    if(!valid(i)) return valid(j)?j:-1;
    if(!valid(j)) return i;
    stats.comparisons++;
    return a[cursors[i]]<=a[cursors[j]]?i:j;
  };
  for(let i=0;i<runs.length;i++) tree[size+i]=i;
  for(let i=size-1;i>0;i--) tree[i]=winner(tree[2*i],tree[2*i+1]);
  const output=[];
  while(tree[1]>=0) {
    const w=tree[1], idx=cursors[w];
    output.push(a[idx]); stats.outputWrites++;
    yield {kind:'select',runs,active:cursors.filter((_,i)=>valid(i)),selected:idx,output:[...output]};
    cursors[w]+=runs[w].d;
    let t=size+w; tree[t]=valid(w)?w:-1;
    for(t=Math.floor(t/2);t>0;t=Math.floor(t/2)) tree[t]=winner(tree[2*t],tree[2*t+1]);
  }
  const s=runs[0].s,e=runs.at(-1).e;
  for(let i=0;i<output.length;i++) a[s+i]=output[i];
  stats.copyWrites+=output.length; stats.merges++;
  yield {kind:'merge',runs:[{s,e,d:1}],active:[]};
  return {s,e,d:1};
}
export function* sortSteps(input, version=5) {
  if(![1,2,3,4,5].includes(version)) throw new RangeError('Unknown version');
  if(!input.every(Number.isFinite)) throw new TypeError('Finite numbers required');
  const a=[...input], stats={comparisons:0,outputWrites:0,copyWrites:0,merges:0};
  function* show(gen) {
    let next=gen.next();
    while(!next.done) {
      const f=next.value;
      yield {...f,runs:f.runs.map(r=>({...r})),array:[...a],stats:{...stats}};
      next=gen.next();
    }
    return next.value;
  }
  let runs=yield* show(detect(a,version<=2));
  if(runs.length===1 && runs[0].d===-1) {
    a.reverse();
    yield {kind:'reverse',array:[...a],runs:[{s:0,e:a.length,d:1}],active:[],stats:{...stats}};
  }
  if(version===1) {
    while(runs.length>1) runs=[yield* show(merge(a,runs.slice(0,2),stats)),...runs.slice(2)];
  } else {
    while(runs.length>1) {
      const width=version===5?runs.length:version===4?4:2, next=[];
      for(let i=0;i<runs.length;i+=width) {
        const group=runs.slice(i,i+width);
        next.push(group.length===1?group[0]:yield* show(merge(a,group,stats)));
      }
      runs=next;
    }
  }
  yield {kind:'done',array:[...a],runs:a.length?[{s:0,e:a.length,d:1}]:[],active:[],stats:{...stats}};
  return a;
}
