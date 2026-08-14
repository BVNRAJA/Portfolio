// Public Certificates Renderer
import { db, isFirebaseConfigured } from './firebase-config.js';
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const fallbackCertificates = [
  {
    id: "cert_1",
    title: "Java Programming Certificate",
    organization: "XYZ Learning Portal",
    issueDate: "2026-01-15",
    imageUrl: "https://images.unsplash.com/photo-1523289333742-be1143f6b766?q=80&w=800&auto=format&fit=crop",
    credentialUrl: "https://example.com/certificates/java-2026",
    description: "Mastered Core Java concepts, Object-Oriented Programming, Multithreading, and Data Structures."
  },
  {
    id: "cert_2",
    title: "Full Stack Web Development",
    organization: "Coursera / Meta",
    issueDate: "2025-08-20",
    imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop",
    credentialUrl: "https://example.com/certificates/web-dev-2025",
    description: "Completed intensive coursework on HTML5, CSS3, JavaScript ES6+, responsive design, and Web APIs."
  }
];

export function renderCertificates(certsToRender) {
  const container = document.getElementById('certificatesContainer');
  if (!container) return;

  if (!certsToRender || certsToRender.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-12 glass-card rounded-2xl border border-slate-800">
        <i class="fas fa-award text-4xl text-slate-600 mb-3"></i>
        <h4 class="text-xl font-bold text-slate-300">No certificates added yet</h4>
      </div>
    `;
    return;
  }

  container.innerHTML = certsToRender.map(cert => `
    <div class="glass-card rounded-2xl overflow-hidden border border-slate-800 card-hover flex flex-col group">
      <div class="relative h-44 bg-slate-900 overflow-hidden">
        <img 
          src="${cert.imageUrl}" 
          alt="${cert.title}" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22600%22 height=%22400%22 viewBox=%220 0 600 400%22><rect width=%22600%22 height=%22400%22 fill=%22%23111827%22/><text x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%236B7280%22 font-family=%22sans-serif%22 font-size=%2220%22>Certificate Preview</text></svg>'"
        />
        <div class="absolute bottom-2 right-2 px-2.5 py-1 text-xs font-semibold rounded bg-slate-950/80 text-cyan-400 border border-slate-700 font-mono">
          ${cert.issueDate || '2026'}
        </div>
      </div>
      <div class="p-6 flex flex-col flex-grow">
        <h4 class="text-lg font-bold text-white mb-1 group-hover:text-cyan-400 transition-colors">${cert.title}</h4>
        <p class="text-xs font-semibold text-purple-400 mb-3"><i class="fas fa-check-circle mr-1"></i> Issued by: ${cert.organization}</p>
        <p class="text-slate-400 text-sm mb-5 leading-relaxed flex-grow">${cert.description || ''}</p>
        
        ${cert.credentialUrl ? `
          <a href="${cert.credentialUrl}" target="_blank" class="mt-auto inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-cyan-400 font-semibold text-sm transition-all duration-300 border border-slate-700">
            <i class="fas fa-external-link-alt mr-2"></i> View Credential
          </a>
        ` : ''}
      </div>
    </div>
  `).join('');
}

export function loadCertificates() {
  if (isFirebaseConfigured() && db) {
    const certRef = ref(db, 'certificates');
    onValue(certRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        renderCertificates(Object.values(data));
      } else {
        renderCertificates(fallbackCertificates);
      }
    }, () => {
      renderCertificates(fallbackCertificates);
    });
  } else {
    renderCertificates(fallbackCertificates);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCertificates();
});
