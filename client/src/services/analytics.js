import axios from 'axios'
export const auth=t=>({headers:{Authorization:`Bearer ${t}`}})
export async function trackEvent(payload){const t=localStorage.getItem('unlox_viewer');if(!t)return;try{await axios.post('/api/analytics/event',{page:location.pathname,...payload},auth(t))}catch{/* never block the site */}}
