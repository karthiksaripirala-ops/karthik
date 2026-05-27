const AUTH_KEY = 'stacklyAuthSession';
const ROLE_LABELS = {
  customer: 'Customer',
  manager: 'Branch Manager',
  advisor: 'Financial Advisor',
  admin: 'Admin'
};

function getAuthSession(){
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY)) || null;
  } catch (err) {
    return null;
  }
}

function saveAuthSession(session){
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

function clearAuthSession(){
  localStorage.removeItem(AUTH_KEY);
}

function isLoggedIn(){
  return Boolean(getAuthSession());
}

/* PAGE NAVIGATION */
function go(page) {
  if (page === 'home') return window.location.href = 'index.html';
  if (page === 'dashboard' && !isLoggedIn()) return window.location.href = 'login.html?redirect=dashboard';
  window.location.href = page + '.html';
}

function goBack(){
  if (window.history.length > 1) {
    window.history.back();
  } else {
    go('home');
  }
}


/* HAMBURGER */
function toggleMenu(){
  const m=document.getElementById('navMenu');
  if(m) m.classList.toggle('open');
}
function toggleMenu2(){
  const m=document.getElementById('nm2');
  if(m) m.classList.toggle('open');
}

/* NAVBAR SCROLL EFFECT */
window.addEventListener('scroll',()=>{
  document.querySelectorAll('.navbar').forEach(n=>{
    n.classList.toggle('scrolled',window.scrollY>8);
  });
});

/* HERO TABS */
function htabClick(el){
  el.closest('.hero-tabs').querySelectorAll('.htab').forEach(t=>t.classList.remove('on'));
  el.classList.add('on');
}

/* STRIP TABS */
function stabClick(el){
  el.closest('.sstrip-inner').querySelectorAll('.stab').forEach(t=>t.classList.remove('on'));
  el.classList.add('on');
}

/* EMI CALCULATOR */
function fmt(n){return'Rs. '+Math.round(n).toLocaleString('en-IN');}
function calcEMI(){
  if(!document.getElementById('la')) return;
  const P=parseFloat(document.getElementById('la').value);
  const yr=parseFloat(document.getElementById('tn').value);
  const r=parseFloat(document.getElementById('ra').value)/12/100;
  const n=yr*12;
  const emi=(P*r*Math.pow(1+r,n))/(Math.pow(1+r,n)-1);
  const total=emi*n;
  const interest=total-P;
  const rateVal=parseFloat(document.getElementById('ra').value);
  document.getElementById('lad').textContent=fmt(P);
  document.getElementById('tnd').textContent=yr+(yr===1?' Year':' Years');
  document.getElementById('rd').textContent=rateVal.toFixed(1)+'%';
  document.getElementById('emiR').textContent=fmt(emi);
  document.getElementById('pd').textContent=fmt(P);
  document.getElementById('id').textContent=fmt(interest);
  document.getElementById('td').textContent=fmt(total);
  document.getElementById('tnd2').textContent=yr+' Year'+(yr>1?'s':'')+' ('+n+' months)';
}
calcEMI();

/* TOAST */
function toast(msg){
  const t=document.getElementById('toastEl');
  if(!t) return;
  t.textContent=msg;t.classList.add('show');
  clearTimeout(t._tid);
  t._tid=setTimeout(()=>t.classList.remove('show'),3200);
}

/* CONTACT FORM */
function submitContact(e){
  e.preventDefault();
  document.getElementById('cform').style.display='none';
  document.getElementById('cSuc').style.display='block';
  toast('OK: Message sent! We\'ll respond within 24 hours.');
}


/* NEWSLETTER */
function nlSub(){
  const inp=document.getElementById('nlEmail');
  if(inp&&inp.value.includes('@')){
    toast('OK: Subscribed! Check your inbox.');inp.value='';
  } else {
    toast('Please enter a valid email address.');
  }
}

/* SCROLL REVEAL */
const revObs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.style.opacity='1';
      e.target.style.transform='translateY(0)';
    }
  });
},{threshold:0.1});
document.querySelectorAll('.ocard,.scard,.bcard,.tcard,.stat-c,.tmcard,.bacard,.witem').forEach(el=>{
  el.style.opacity='0';
  el.style.transform='translateY(18px)';
  el.style.transition='opacity .5s ease,transform .5s ease';
  revObs.observe(el);
});

function submitLogin(e){
  e.preventDefault();
  const form=e.target;
  const customerId=form.elements.customerId.value.trim();
  const role=form.elements.role.value;
  saveAuthSession({
    name: customerId || 'Stackly User',
    role,
    loggedInAt: new Date().toISOString()
  });
  toast('Login successful. Opening dashboard...');
  setTimeout(()=>go(new URLSearchParams(window.location.search).get('redirect') || 'dashboard'),900);
}

function submitSignup(e){
  e.preventDefault();
  const form=e.target;
  const firstName=form.querySelector('input[type="text"]').value.trim();
  const textInputs=form.querySelectorAll('input[type="text"]');
  const lastName=textInputs[1] ? textInputs[1].value.trim() : '';
  const role=form.elements.role.value;
  saveAuthSession({
    name: `${firstName} ${lastName}`.trim() || 'Stackly User',
    role,
    loggedInAt: new Date().toISOString()
  });
  toast('Account created. Opening dashboard...');
  setTimeout(()=>go('dashboard'),1000);
}

function logout(){
  clearAuthSession();
  toast('Signed out successfully.');
  setTimeout(()=>go('login'),650);
}

function updateAuthUI(){
  const session=getAuthSession();
  const onDashboard=window.location.pathname.toLowerCase().endsWith('dashboard.html');

  if(onDashboard && !session){
    window.location.replace('login.html?redirect=dashboard');
    return;
  }

  document.querySelectorAll('a[href="dashboard.html"]').forEach(link=>{
    link.closest('li')?.remove();
  });

  document.querySelectorAll('.nav-ctas').forEach(ctas=>{
    if(session){
      ctas.innerHTML='<button class="btn-ghost" onclick="go(\'dashboard\')">My Account</button><button class="btn-cta" onclick="logout()">Logout</button>';
    } else {
      ctas.innerHTML='<button class="btn-ghost" onclick="go(\'login\')">Login</button><button class="btn-cta" onclick="go(\'signup\')">Open Account</button>';
    }
  });

  if(session){
    const roleLabel=ROLE_LABELS[session.role] || 'Customer';
    const nameEl=document.getElementById('dashUserName');
    const roleEl=document.getElementById('dashUserRole');
    if(nameEl) nameEl.textContent=session.name || 'Stackly User';
    if(roleEl) roleEl.textContent=roleLabel;
  }
}

function showDashPanel(panel){
  document.querySelectorAll('.dash-tab').forEach(btn=>{
    btn.classList.toggle('active',btn.dataset.panel===panel);
  });
  document.querySelectorAll('.dash-panel').forEach(section=>{
    section.classList.toggle('active',section.id===`panel-${panel}`);
  });
}

function formatDashboardMoney(value){
  return 'Rs. '+Math.round(value).toLocaleString('en-IN');
}

function updateRevenueProjection(){
  const input=document.getElementById('revenueInput');
  if(!input) return;
  const invoiceCount=parseInt(input.value,10);
  const projected=invoiceCount*70000;
  const formatted=projected>=100000 ? `Rs. ${(projected/100000).toFixed(1)}L` : formatDashboardMoney(projected);
  const projection=document.getElementById('revenueProjection');
  const cardValue=document.getElementById('dashRevenue');
  const delta=document.getElementById('revenueDelta');
  const note=document.getElementById('dashRevenueNote');
  if(projection) projection.textContent=formatted;
  if(cardValue) cardValue.textContent=formatted;
  if(delta) delta.textContent=`Based on ${invoiceCount} invoices at current average value.`;
  if(note) note.textContent=`${invoiceCount} invoices projected this month`;
}

function saveDashboardSettings(e){
  e.preventDefault();
  const session=getAuthSession() || {};
  const name=document.getElementById('dashDisplayName')?.value.trim() || 'Stackly User';
  const role=document.getElementById('dashSettingsRole')?.value || 'customer';
  const alerts=Boolean(document.getElementById('dashAlerts')?.checked);
  saveAuthSession({
    ...session,
    name,
    role,
    alerts,
    updatedAt:new Date().toISOString()
  });
  updateAuthUI();
  toast('Settings saved.');
}

function initDashboard(){
  if(!document.getElementById('dashboardRoot')) return;
  const session=getAuthSession() || {};
  const nameInput=document.getElementById('dashDisplayName');
  const roleInput=document.getElementById('dashSettingsRole');
  const alertsInput=document.getElementById('dashAlerts');
  if(nameInput) nameInput.value=session.name || '';
  if(roleInput) roleInput.value=session.role || 'customer';
  if(alertsInput) alertsInput.checked=session.alerts !== false;
  document.querySelectorAll('.dash-tab').forEach(btn=>{
    btn.addEventListener('click',()=>showDashPanel(btn.dataset.panel));
  });
  document.querySelectorAll('[data-toast]').forEach(el=>{
    el.addEventListener('click',()=>toast(el.dataset.toast));
  });
  updateRevenueProjection();
}

updateAuthUI();
initDashboard();
