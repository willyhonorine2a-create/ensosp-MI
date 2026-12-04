import {centerLine,colorCenterControl} from './centers.js';
import QRCode from 'qrcode';
import {publicAccessUrl} from './public-access.js';
import {client,loadInventory} from './inventory-repository.js';
import {kinds,statuses} from '../supabase/functions/_shared/report-model.js';
const $=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);return n;};
let authRevision=0;let admin=false,epoch=0,detailEpoch=0,offset=0,current=null,fleet=null,loading=false,visibleMails=[];
const mailStates={pending:'En attente',sending:'En cours d’envoi',sent:'Envoyée au service mail',failed:'En échec'};
const mailState=report=>{const mail=Array.isArray(report.mail)?report.mail[0]:report.mail;return mail?.state||'unknown';};
const check=()=>{if(!admin)throw Error('Accès administrateur requis');};
function clearPrivate(){qrRevision++;invalidateQr();visibleMails=[];$('reportMailSummary').textContent='';$('reportEmpty').hidden=true;admin=false;epoch++;detailEpoch++;current=null;$('reportList').replaceChildren();$('reportDetailContent').replaceChildren();$('reportDetail').close();$('reportAdminWorkspace').hidden=true;$('reportDecision').reset();}
async function loadReports(reset=true){
 if(!admin)return;
 const id=++epoch;loading=true;$('refreshReports').disabled=true;$('moreReports').disabled=true;$('adminReportStatus').textContent='Chargement…';if(reset){offset=0;visibleMails=[];$('reportMailSummary').textContent='';$('reportEmpty').hidden=true;$('reportList').replaceChildren();}
 try{
 const selectedMail=$('reportMailFilter').value;
 let query=client.from('inventory_reports').select(`id,reference,vehicle_id,vehicle_name,registration,center,status,created_at,items,revision,mail:inventory_report_mail${selectedMail?'!inner':''}(state)`).order('created_at',{ascending:false}).order('id').range(offset,offset+24);
 for(const [name,input] of [['status','reportStatusFilter'],['center','reportCenterFilter'],['vehicle_id','reportVehicleFilter']])if($(input).value)query=query.eq(name,$(input).value);
 if(selectedMail)query=query.eq('mail.state',selectedMail);
 const {data,error}=await query;if(error)throw error;if(id!==epoch||!admin)return;
 for(const report of data){
  const card=make('article');card.className='report-card';
  const badges=make('div');badges.className='report-badges';
  const badge=make('span',`Dossier : ${statuses[report.status]}`);badge.className=`report-tag ${report.status}`;
  const state=mailState(report),mailBadge=make('span',`Mail : ${mailStates[state]||'Non programmé'}`);mailBadge.className=`report-tag mail-${state}`;
  badges.append(badge,mailBadge);visibleMails.push(state);
  const open=make('button','Consulter et traiter');open.onclick=()=>openReport(report.id);
  const title=make('h3',`SIG-${report.reference} · ${report.vehicle_name}`);
  const preview=make('p',report.items.map(item=>`${kinds[item.kind]} · ${item.designation}`).join(' / '));preview.className='report-preview';
  card.append(badges,title,centerLine(make('p'),report.center,{after:` · ${report.registration}`}),preview,make('p',new Date(report.created_at).toLocaleString('fr-FR')),open);$('reportList').append(card);
 }
 $('reportMailSummary').textContent=visibleMails.length?`Sur les ${visibleMails.length} fiches chargées : ${visibleMails.filter(s=>s==='pending'||s==='sending').length} notification(s) en attente ou en cours · ${visibleMails.filter(s=>s==='failed').length} en échec.`:'';

 offset+=data.length;$('reportEmpty').hidden=offset>0;$('moreReports').hidden=data.length<25;$('adminReportStatus').textContent=offset?`${offset} signalement(s) affiché(s)`:'Aucun signalement dans cette sélection.';
 }catch{$('adminReportStatus').textContent='Impossible de charger les signalements. Actualisez la page ou contactez votre administrateur.';}
 finally{if(id===epoch){loading=false;$('refreshReports').disabled=false;$('moreReports').disabled=false;}}
}
async function openReport(id){
 check();const ticket=++detailEpoch;current=null;$('reportDetailTitle').textContent='Chargement…';$('reportDetailContent').replaceChildren();$('reportDecision').hidden=false;$('reportDecision').querySelector('[type=submit]').disabled=true;$('reportDecisionError').textContent='';if(!$('reportDetail').open)$('reportDetail').showModal();
 try{
 const [{data:report,error},{data:events,error:eventsError},{data:mail,error:mailError}]=await Promise.all([client.from('inventory_reports').select('*').eq('id',id).single(),client.from('inventory_report_events').select('*').eq('report_id',id).order('created_at'),client.from('inventory_report_mail').select('state,attempts,last_error,sent_at').eq('report_id',id).maybeSingle()]);
 if(error||eventsError||mailError)throw Error();if(ticket!==detailEpoch||!admin||!$('reportDetail').open)return;current=report;
 $('reportDetailTitle').textContent=`SIG-${report.reference} · ${report.vehicle_name}`;
 const content=$('reportDetailContent');content.append(centerLine(make('p'),report.center,{after:` · ${report.registration} · ${new Date(report.created_at).toLocaleString('fr-FR')}`}),make('p',`Déclarant : ${report.reporter_name||'Non renseigné'} · Contact : ${report.reporter_contact||'Non renseigné'}`));
 const list=make('ul');for(const item of report.items){const line=make('li');line.append(make('strong',`${item.section} · ${item.designation}`),make('p',`${kinds[item.kind]} · quantité : ${item.quantity}\n${item.description}`));list.append(line);}content.append(list);
 const photos=make('div');content.append(photos);
 for(const photo of report.photos){const signed=await client.storage.from('inventory-report-photos').createSignedUrl(photo.path,60);if(ticket!==detailEpoch||!admin||!$('reportDetail').open)return;if(signed.error){photos.append(make('p','Photo indisponible'));continue;}const link=make('a');link.href=signed.data.signedUrl;link.target='_blank';link.rel='noopener noreferrer';const image=make('img');image.src=signed.data.signedUrl;image.alt='Photo jointe au signalement';link.append(image);photos.append(link);}
 content.append(make('h3','Notification mail'),make('p',`${mailStates[mail?.state]||'Non programmée'} · ${mail?.attempts||0} tentative(s)`),make('p','Un envoi accepté par le service mail ne garantit pas sa réception dans la boîte du destinataire.'));
 if(mail?.state==='failed'){const retry=make('button','Reprogrammer la notification');retry.className='secondary';retry.onclick=async()=>{retry.disabled=true;const result=await client.rpc('retry_inventory_report_mail',{p_id:report.id});if(result.error){retry.disabled=false;$('reportDecisionError').textContent='Reprogrammation impossible';}else await openReport(report.id);};content.append(retry);}
 content.append(make('h3','Historique du suivi'));for(const event of events)content.append(make('p',`${new Date(event.created_at).toLocaleString('fr-FR')} · ${statuses[event.old_status]} → ${statuses[event.new_status]}\n${event.comment}`));if(!events.length)content.append(make('p','Aucune action administrative pour le moment.'));
 $('reportDecision').elements.status.value=report.status;$('reportDecision').elements.comment.value='';$('reportDecision').hidden=false;$('reportDecision').querySelector('[type=submit]').disabled=false;
 }catch{if(ticket===detailEpoch){$('reportDetailTitle').textContent='Signalement indisponible';$('reportDetailContent').append(make('p','Vérifiez vos droits ou rechargez la liste.'));$('reportDecision').hidden=false;$('reportDecision').querySelector('[type=submit]').disabled=true;}}
}
$('closeReportDetail').onclick=()=>{detailEpoch++;current=null;$('reportDetail').close();$('reportDetailContent').replaceChildren();};$('reportDetail').addEventListener('close',()=>{detailEpoch++;current=null;$('reportDetailContent').replaceChildren();});
$('reportDecision').onsubmit=async event=>{event.preventDefault();if(!current||!admin)return;const report=current,button=event.currentTarget.querySelector('[type=submit]');button.disabled=true;$('reportDecisionError').textContent='';try{const {error}=await client.rpc('update_inventory_report',{p_id:report.id,p_revision:report.revision,p_status:event.currentTarget.elements.status.value,p_comment:event.currentTarget.elements.comment.value});if(error)throw error;await openReport(report.id);await loadReports();}catch(error){$('reportDecisionError').textContent=error.code==='40001'?'Ce signalement a changé. Fermez et rouvrez sa fiche.':'Enregistrement impossible. Vérifiez votre accès.';}finally{button.disabled=false;}};
async function sessionChanged(){
 const authEpoch=++authRevision;clearPrivate();const {data:{session}}=await client.auth.getSession();
 const result=session?await client.rpc('stock_is_admin'):{data:false};if(authEpoch!==authRevision)return;
 clearPrivate();$('reportLogout').hidden=!session;$('reportLoginPanel').hidden=!!session;
 if(result.error||result.data!==true){$('adminReportStatus').textContent=session?'Cet espace est réservé aux administrateurs.':'Connectez-vous avec un compte administrateur.';return;}
 admin=true;$('reportAdminWorkspace').hidden=false;
 try{fleet=await loadInventory();if(!admin||authEpoch!==authRevision)return;const centers=[...new Set(fleet.vehicles.map(v=>v.center))].sort();$('reportCenterFilter').replaceChildren(new Option('Tous les centres',''),...centers.map(c=>new Option(c,c)));$('reportVehicleFilter').replaceChildren(new Option('Tous les engins',''),...fleet.vehicles.map(v=>new Option(v.name,v.id)));$('qrCenter').replaceChildren(new Option('Tous les centres',''),...centers.map(c=>new Option(c,c)));colorCenterControl($('reportCenterFilter'));colorCenterControl($('qrCenter'));qrCenterChanged();const config=await (await fetch('/signalement/config.json')).json();$('qrUrl').value=new URL(config.publicFormUrl||location.origin).origin;await loadReports();const id=new URLSearchParams(location.hash.slice(1)).get('report');if(id)await openReport(id);}catch{$('adminReportStatus').textContent='Parc ou configuration indisponible. Actualisez la page.';}
}
$('reportAdminLogin').onsubmit=async event=>{event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');button.disabled=true;const {error}=await client.auth.signInWithPassword({email:form.elements.email.value,password:form.elements.password.value});form.elements.password.value='';if(error)$('adminReportStatus').textContent='Connexion impossible. Vérifiez vos identifiants.';else await sessionChanged();button.disabled=false;};
$('reportLogout').onclick=async()=>{const {error}=await client.auth.signOut({scope:'local'});if(error){$('adminReportStatus').textContent='Déconnexion impossible';return;}clearPrivate();await sessionChanged();};
for(const input of ['reportStatusFilter','reportMailFilter','reportCenterFilter','reportVehicleFilter'])$(input).onchange=()=>loadReports();$('refreshReports').onclick=()=>loadReports();$('moreReports').onclick=()=>{if(!loading)loadReports(false);};
function qrCenterChanged(){const vehicles=fleet.vehicles.filter(v=>!$('qrCenter').value||v.center===$('qrCenter').value);$('qrVehicle').replaceChildren(new Option('Tous les engins',''),...vehicles.map(v=>new Option(`${v.name} — ${v.center}`,v.id)));colorCenterControl($('qrVehicle'),id=>fleet.vehicles.find(v=>v.id===id)?.center);}
function invalidateQr(){
 $('qrDownload').hidden=true;$('qrCanvas').hidden=true;$('qrMessage').textContent='Générez le QR pour afficher et vérifier sa destination.';
}
$('qrDestination').onchange=invalidateQr;
$('qrUrl').oninput=invalidateQr;
$('qrCenter').onchange=()=>{qrCenterChanged();invalidateQr();};
$('qrVehicle').onchange=invalidateQr;
let qrRevision=0;
$('qrForm').addEventListener('input',()=>{qrRevision++;invalidateQr();});
$('qrForm').addEventListener('change',()=>{qrRevision++;invalidateQr();});
$('qrForm').onsubmit=async event=>{
 event.preventDefault();invalidateQr();const revision=++qrRevision;
 try{
  check();const url=publicAccessUrl({baseUrl:$('qrUrl').value,destination:$('qrDestination').value,center:$('qrCenter').value,vehicle:$('qrVehicle').value});
  // Render off screen so a changed selection cannot expose an obsolete QR.
  const canvas=document.createElement('canvas');await QRCode.toCanvas(canvas,url,{width:480,margin:4,errorCorrectionLevel:'M',color:{dark:'#172c43',light:'#ffffff'}});
  if(revision!==qrRevision||!admin)return;
  const target=$('qrCanvas');target.width=canvas.width;target.height=canvas.height;target.getContext('2d').drawImage(canvas,0,0);target.hidden=false;
  $('qrDownload').href=canvas.toDataURL('image/png');$('qrDownload').download=`${$('qrDestination').value==='inventory'?'inventaires':'signalement'}-${$('qrVehicle').value||'parc'}.png`;$('qrDownload').hidden=false;
  $('qrMessage').textContent=`Destination : ${url}. Testez le scan sur un téléphone avant impression.`;
 }catch(error){if(revision===qrRevision)$('qrMessage').textContent=error.message;}
};
client.auth.onAuthStateChange((_event,session)=>{if(!session){authRevision++;clearPrivate();}setTimeout(()=>sessionChanged(),0);});await sessionChanged();
