/* Validation côté client — Contact */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');
const fields = { name: document.getElementById('name'), email: document.getElementById('email'), message: document.getElementById('message') };
const errors = { name: document.getElementById('err-name'), email: document.getElementById('err-email'), message: document.getElementById('err-message') };
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
function setError(field, hasError){ if(!errors[field]||!fields[field]) return; errors[field].hidden=!hasError; fields[field].setAttribute('aria-invalid', String(hasError)); }
function validate(){
  let ok = true;
  setError('name', !fields.name.value.trim()); if(!fields.name.value.trim()) ok=false;
  const validEmail = emailRegex.test(fields.email.value.trim()); setError('email', !validEmail); if(!validEmail) ok=false;
  setError('message', !fields.message.value.trim()); if(!fields.message.value.trim()) ok=false;
  return ok;
}
form?.addEventListener('submit', e=>{
  e.preventDefault(); statusEl.textContent='';
  if(!validate()){ statusEl.textContent='Veuillez corriger les erreurs ci-dessus.'; return; }
  statusEl.textContent='Envoi en cours…';
  setTimeout(()=>{ statusEl.textContent='Merci ! Votre message a été envoyé avec succès (simulation).'; form.reset(); }, 600);
});
Object.values(fields).forEach(el=> el?.addEventListener('input', ()=>validate()));
