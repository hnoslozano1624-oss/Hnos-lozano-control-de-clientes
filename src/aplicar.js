
/* ───────── Flujo de caja: una entrada de un cliente se aplica a su cobro pendiente ─────────
   Antes, "Registrar entrada" con un cliente solo creaba una "otra entrada de dinero" y el saldo del cliente no cambiaba. */
const _expenseFormAplicar=expenseForm;
expenseForm=function(e,defStatus,defDate,preset){
  const r=_expenseFormAplicar(e,defStatus,defDate,preset);
  if(e) return r;
  try{
    const kind=$('#ex-kind'), cli=$('#ex-client'), anchor=cli&&cli.closest('.f2');
    if(!kind||!cli||!anchor) return r;
    const box=document.createElement('div'); box.className='fld'; box.id='ex-apply-box'; box.style.display='none'; box.style.maxWidth='560px';
    box.innerHTML='<label for="ex-apply">Aplicar a un cobro del cliente</label><select class="inp" id="ex-apply"></select><span class="hint">Si es un pago de un cliente, elija el cobro: así baja su saldo por cobrar. Con "No aplicar" queda solo como otra entrada de dinero.</span>';
    anchor.parentNode.insertBefore(box,anchor.nextSibling);
    const sync=()=>{
      const ps=(kind.value==='ingreso'&&cli.value)?S.pays.filter(p=>!p.received&&p.clientId===cli.value).sort((a,b)=>(a.billDate||'').localeCompare(b.billDate||'')||(a.seq||0)-(b.seq||0)):[];
      const sel=$('#ex-apply'), prev=sel.value; box.style.display=ps.length?'flex':'none';
      sel.innerHTML=ps.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.label)+' · '+money(p.amount)+' · '+esc(fmtD(p.billDate))+'</option>').join('')+'<option value="">No aplicar (otra entrada de dinero)</option>';
      if(prev&&Array.from(sel.options).some(o=>o.value===prev)) sel.value=prev;
    };
    kind.addEventListener('change',sync); cli.addEventListener('change',sync); sync();
  }catch(err){ console.error(err); }
  return r;
};
document.addEventListener('click',ev=>{
  const b=ev.target.closest&&ev.target.closest('button'), box=document.getElementById('ex-apply-box'), sel=document.getElementById('ex-apply');
  if(!b||!box||!sel||box.style.display==='none'||!sel.value||b.textContent.trim()!=='Guardar') return;
  const p=S.pays.find(x=>x.id===sel.value); if(!p) return;
  ev.stopImmediatePropagation(); ev.preventDefault();
  const amt=num($('#ex-amt').value), date=$('#ex-date').value||todayS(), note=($('#ex-concept').value||'').trim();
  if(!amt){ toast('Indique el valor.'); return; }
  closeModal(); receiveForm(p);
  setTimeout(()=>{ const a=$('#rc-amt'), d=$('#rc-date'), n=$('#rc-note'); if(d) d.value=date; if(n&&note) n.value=note;
    if(a){ a.value=grp(amt); a.dispatchEvent(new Event('input',{bubbles:true})); } },0);
},true);
