export const ageAt=(birth,date)=>{const [y,m,d]=birth.split('-').map(Number),[Y,M,D]=date.split('-').map(Number);return Y-y-Number(M<m||(M===m&&D<d));};
export const bandFor=(rows,age)=>rows.find(r=>age>=r.min&&(r.max===null||age<=r.max));
export const estimate=r=>r&&r.max!==null&&r.max-r.min===4?r.total/5:null;
export const rank=(rows,r)=>1+rows.filter(x=>x.total>r.total).length;
export function history(snapshots,birth){return Object.values(Object.fromEntries(snapshots.map(s=>[s.date.slice(0,4),s]))).map(s=>{const age=ageAt(birth,s.date),r=bandFor(s.rows,age);return {date:s.date,age,row:r,value:estimate(r)};});}
