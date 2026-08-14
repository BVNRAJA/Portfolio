// Public Projects Renderer with Search & Category Filter
import { db, isFirebaseConfigured } from './firebase-config.js';
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { handleImageError } from './portfolio.js';

const fallbackProjects = [
  {
    id: "proj_1",
    title: "Personal Expense Analyzer",
    description: "A personal finance application used to track income, expenses and budgets with visual analytics.",
    category: "Java",
    technologies: "Java, MySQL, JDBC",
    imageUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=800&auto=format&fit=crop",
    githubUrl: "https://github.com/rajask/personal-expense-analyzer",
    liveDemoUrl: "https://example.com/demo/expense-analyzer",
    status: "Active",
    featured: true
  },
  {
    id: "proj_2",
    title: "Fake Credit Card Detection",
    description: "Machine learning application to detect fraudulent transactions using Python and data science algorithms.",
    category: "Python",
    technologies: "Python, Scikit-Learn, Pandas",
    imageUrl: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=800&auto=format&fit=crop",
    githubUrl: "https://github.com/rajask/fake-credit-card-detection",
    liveDemoUrl: "https://example.com/demo/cc-detection",
    status: "Active",
    featured: true
  },
  {
    id: "proj_3",
    title: "Automatic High Beam Controller",
    description: "IoT embedded software project to dim high beam headlights dynamically during oncoming traffic.",
    category: "Other",
    technologies: "Arduino, Sensors, C++",
    imageUrl: "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
    githubUrl: "https://github.com/rajask/automatic-high-beam-controller",
    liveDemoUrl: "https://example.com/demo/high-beam",
    status: "Active",
    featured: false
  },
  {
    id: "proj_4",
    title: "AnimeWorld",
    description: "An anime exploration web portal featuring top anime shows, search filtering, and user watchlists.",
    category: "Web",
    technologies: "HTML5, CSS3, JavaScript, Web API",
    imageUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop",
    githubUrl: "https://github.com/rajask/animeworld",
    liveDemoUrl: "https://example.com/demo/animeworld",
    status: "Active",
    featured: true
  },
  {
    id: "proj_5",
    title: "Portfolio Website",
    description: "Personal Portfolio & Admin Panel system powered by Firebase Realtime Database.",
    category: "Web",
    technologies: "HTML5, Tailwind CSS, JavaScript, Firebase",
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop",
    githubUrl: "https://github.com/rajask/portfolio-website",
    liveDemoUrl: "https://example.com/demo/portfolio",
    status: "Active",
    featured: true
  }
];

let allProjects = [];
let currentCategory = 'All';
let searchQuery = '';

export function renderProjects(projectsToRender, targetContainerId = 'projectsContainer') {
  const container = document.getElementById(targetContainerId);
  if (!container) return;

  if (!projectsToRender || projectsToRender.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-16 glass-card rounded-2xl border border-slate-800">
        <i class="fas fa-folder-open text-4xl text-slate-600 mb-3"></i>
        <h4 class="text-xl font-bold text-slate-300">No projects available yet</h4>
        <p class="text-slate-500 text-sm mt-1">Check back later or try adjusting your search terms.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = projectsToRender.map(project => `
    <div class="glass-card rounded-2xl overflow-hidden border border-slate-800 card-hover flex flex-col h-full group">
      <div class="relative overflow-hidden h-48 bg-slate-900">
        <img 
          src="${project.imageUrl}" 
          alt="${project.title}" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22600%22 height=%22400%22 viewBox=%220 0 600 400%22><rect width=%22600%22 height=%22400%22 fill=%22%23111827%22/><text x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%236B7280%22 font-family=%22sans-serif%22 font-size=%2220%22>Preview Unavailable</text></svg>'"
        />
        <div class="absolute top-3 right-3 flex items-center gap-2">
          ${project.featured ? `<span class="px-2.5 py-1 text-xs font-bold rounded-md bg-amber-500/90 text-slate-950 shadow-md"><i class="fas fa-star mr-1"></i>Featured</span>` : ''}
          <span class="px-2.5 py-1 text-xs font-semibold rounded-md bg-cyan-500/90 text-slate-950 font-mono">${project.category || 'General'}</span>
        </div>
      </div>
      <div class="p-6 flex flex-col flex-grow">
        <h3 class="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">${project.title}</h3>
        <p class="text-slate-400 text-sm mb-4 line-clamp-3 leading-relaxed flex-grow">${project.description || ''}</p>
        
        <div class="mb-5">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Tech Stack</span>
          <div class="flex flex-wrap gap-1.5">
            ${(project.technologies || '').split(',').map(tech => `
              <span class="px-2 py-0.5 text-xs font-medium rounded-md bg-slate-800 text-slate-300 border border-slate-700/60">${tech.trim()}</span>
            `).join('')}
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-slate-800/80 mt-auto">
          ${project.githubUrl ? `<a href="${project.githubUrl}" target="_blank" class="text-xs font-semibold text-slate-300 hover:text-cyan-400 transition-colors flex items-center"><i class="fab fa-github text-base mr-1.5"></i> GitHub</a>` : '<div></div>'}
          ${project.liveDemoUrl ? `<a href="${project.liveDemoUrl}" target="_blank" class="text-xs font-bold px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all flex items-center"><i class="fas fa-external-link-alt text-xs mr-1.5"></i> Live Demo</a>` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

export function filterAndRenderProjects() {
  let filtered = allProjects;

  if (currentCategory !== 'All') {
    filtered = filtered.filter(p => p.category && p.category.toLowerCase() === currentCategory.toLowerCase());
  }

  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => 
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.technologies && p.technologies.toLowerCase().includes(q))
    );
  }

  renderProjects(filtered, 'projectsContainer');
}

export function initProjectFilters() {
  // Category buttons
  const catBtns = document.querySelectorAll('.project-category-btn');
  catBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      catBtns.forEach(b => {
        b.classList.remove('bg-cyan-500', 'text-slate-950', 'font-bold');
        b.classList.add('bg-slate-800/80', 'text-slate-300', 'hover:bg-slate-700');
      });
      e.currentTarget.classList.remove('bg-slate-800/80', 'text-slate-300', 'hover:bg-slate-700');
      e.currentTarget.classList.add('bg-cyan-500', 'text-slate-950', 'font-bold');

      currentCategory = e.currentTarget.getAttribute('data-category');
      filterAndRenderProjects();
    });
  });

  // Search input
  const searchInput = document.getElementById('projectSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      filterAndRenderProjects();
    });
  }
}

export function loadProjects() {
  const isFeaturedOnly = document.getElementById('featuredProjectsContainer') !== null;

  if (isFirebaseConfigured() && db) {
    const projectsRef = ref(db, 'projects');
    onValue(projectsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        allProjects = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      } else {
        allProjects = fallbackProjects;
      }

      if (isFeaturedOnly) {
        const featured = allProjects.filter(p => p.featured === true || p.featured === 'true');
        renderProjects(featured.length > 0 ? featured : allProjects.slice(0, 3), 'featuredProjectsContainer');
      } else {
        filterAndRenderProjects();
      }
    }, () => {
      allProjects = fallbackProjects;
      if (isFeaturedOnly) {
        renderProjects(allProjects.slice(0, 3), 'featuredProjectsContainer');
      } else {
        filterAndRenderProjects();
      }
    });
  } else {
    allProjects = fallbackProjects;
    if (isFeaturedOnly) {
      renderProjects(allProjects.slice(0, 3), 'featuredProjectsContainer');
    } else {
      filterAndRenderProjects();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadProjects();
  initProjectFilters();
});
