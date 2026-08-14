// Public Skills Renderer
import { db, isFirebaseConfigured } from './firebase-config.js';
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const fallbackSkills = [
  { name: "Java", category: "Programming", percentage: 80, icon: "fab fa-java", displayOrder: 1 },
  { name: "JavaScript", category: "Programming", percentage: 85, icon: "fab fa-js", displayOrder: 2 },
  { name: "Python", category: "Programming", percentage: 75, icon: "fab fa-python", displayOrder: 3 },
  { name: "HTML5", category: "Web Development", percentage: 90, icon: "fab fa-html5", displayOrder: 4 },
  { name: "CSS3", category: "Web Development", percentage: 85, icon: "fab fa-css3-alt", displayOrder: 5 },
  { name: "Tailwind CSS", category: "Web Development", percentage: 80, icon: "fas fa-wind", displayOrder: 6 },
  { name: "Bootstrap", category: "Web Development", percentage: 75, icon: "fab fa-bootstrap", displayOrder: 7 },
  { name: "React.js", category: "Web Development", percentage: 70, icon: "fab fa-react", displayOrder: 8 },
  { name: "MySQL", category: "Database", percentage: 80, icon: "fas fa-database", displayOrder: 9 },
  { name: "Firebase Realtime DB", category: "Database", percentage: 85, icon: "fas fa-fire", displayOrder: 10 },
  { name: "Git & GitHub", category: "Tools", percentage: 85, icon: "fab fa-github", displayOrder: 11 },
  { name: "VS Code", category: "Tools", percentage: 90, icon: "fas fa-code", displayOrder: 12 }
];

let allSkills = [];
let currentCategory = 'All';

export function renderSkills(skillsToRender) {
  const container = document.getElementById('skillsContainer');
  if (!container) return;

  if (!skillsToRender || skillsToRender.length === 0) {
    container.innerHTML = `<div class="col-span-full text-center py-10 text-slate-400">No skills found.</div>`;
    return;
  }

  // Sort by display order or percentage
  skillsToRender.sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));

  container.innerHTML = skillsToRender.map((skill) => `
    <div class="glass-card p-6 rounded-2xl border border-slate-800 card-hover group">
      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <i class="${skill.icon || 'fas fa-code'} text-lg"></i>
          </div>
          <div>
            <h4 class="font-bold text-white group-hover:text-cyan-400 transition-colors">${skill.name}</h4>
            <span class="text-xs text-slate-400">${skill.category || 'General'}</span>
          </div>
        </div>
        <span class="text-sm font-bold text-cyan-400 font-mono">${skill.percentage}%</span>
      </div>
      <div class="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
        <div class="bg-gradient-to-r from-cyan-500 to-purple-600 h-2.5 rounded-full progress-bar-fill" style="width: ${skill.percentage}%"></div>
      </div>
    </div>
  `).join('');
}

export function initSkillsFilter() {
  const filterBtns = document.querySelectorAll('.skill-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => {
        b.classList.remove('bg-cyan-500', 'text-slate-950', 'font-bold');
        b.classList.add('bg-slate-800/80', 'text-slate-300', 'hover:bg-slate-700');
      });
      e.target.classList.remove('bg-slate-800/80', 'text-slate-300', 'hover:bg-slate-700');
      e.target.classList.add('bg-cyan-500', 'text-slate-950', 'font-bold');

      currentCategory = e.target.getAttribute('data-category');
      if (currentCategory === 'All') {
        renderSkills(allSkills);
      } else {
        const filtered = allSkills.filter(s => s.category === currentCategory);
        renderSkills(filtered);
      }
    });
  });
}

export function loadSkills() {
  if (isFirebaseConfigured() && db) {
    const skillsRef = ref(db, 'skills');
    onValue(skillsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        allSkills = Object.values(data);
      } else {
        allSkills = fallbackSkills;
      }
      renderSkills(allSkills);
    }, () => {
      allSkills = fallbackSkills;
      renderSkills(allSkills);
    });
  } else {
    allSkills = fallbackSkills;
    renderSkills(allSkills);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadSkills();
  initSkillsFilter();
});
