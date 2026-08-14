// Public Portfolio Core Script - Theme, Dynamic Data & Global Handlers
import { db, isFirebaseConfigured } from './firebase-config.js';
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// Global Fallback Data in case Firebase Config is pending setup
export const fallbackData = {
  profile: {
    name: "RAJA S K",
    title: "BE CSE Student | Web Developer | Java Developer",
    bio: "Passionate Computer Science student focused on building modern web applications and practical software solutions.",
    about: "I am a Computer Science and Engineering student passionate about web development, Java programming and building practical software applications.",
    profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop",
    email: "rajask.dev@gmail.com",
    phone: "+91 98765 43210",
    location: "Tamil Nadu, India",
    careerObjective: "To leverage technical skills in web development and software engineering to contribute to impactful tech projects while expanding knowledge in modern full-stack development.",
    resumeUrl: "https://example.com/resume-raja-sk.pdf"
  },
  socialLinks: {
    github: "https://github.com/rajask",
    linkedin: "https://linkedin.com/in/rajask",
    instagram: "https://instagram.com/rajask_dev",
    email: "mailto:rajask.dev@gmail.com",
    other: "https://twitter.com/rajask_dev"
  },
  education: {
    "edu_1": {
      degree: "BE Computer Science and Engineering",
      institution: "MP. Nachimuthu M. Jaganathan Engineering College",
      startYear: "2023",
      endYear: "2027",
      cgpa: "8.5 CGPA",
      description: "Focusing on Data Structures, OOPs in Java, DBMS, and Web Technologies."
    },
    "edu_2": {
      degree: "Higher Secondary Certificate (HSC)",
      institution: "State Board High School",
      startYear: "2021",
      endYear: "2023",
      cgpa: "90%",
      description: "Specialized in Computer Science, Mathematics, and Science subjects."
    }
  },
  experience: {
    "exp_1": {
      company: "Techvolt Software",
      role: "Frontend / Python Intern",
      type: "Internship",
      startDate: "2024-06-01",
      endDate: "2024-07-31",
      description: "Developed interactive frontend components using HTML/CSS/JavaScript and python scripts.",
      companyUrl: "https://example.com/techvolt",
      certificateUrl: "#"
    },
    "exp_2": {
      company: "Thiranex",
      role: "Full Stack Web Development Intern",
      type: "Virtual Internship",
      startDate: "2024-08-01",
      endDate: "2024-09-30",
      description: "Built responsive web applications, integrated Firebase endpoints, and optimized performance.",
      companyUrl: "https://example.com/thiranex",
      certificateUrl: "#"
    }
  }
};

// SVG Placeholder Data URI for broken images
export const DEFAULT_PLACEHOLDER_IMAGE = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23111827"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%236B7280" font-family="sans-serif" font-size="20">Image Unavailable</text></svg>`;

// Handle Image Errors gracefully
export function handleImageError(imgElement) {
  imgElement.onerror = null; // Prevents infinite loop
  imgElement.src = DEFAULT_PLACEHOLDER_IMAGE;
}

// Toast Notifications
export function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  const bgColors = {
    success: 'bg-emerald-600 border-emerald-400',
    error: 'bg-rose-600 border-rose-400',
    info: 'bg-cyan-600 border-cyan-400'
  };
  toast.className = `fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl border text-white font-medium shadow-2xl transition-all duration-300 transform translate-y-10 opacity-0 flex items-center space-x-2 ${bgColors[type] || bgColors.info}`;
  toast.innerHTML = `<span>${message}</span>`;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.remove('translate-y-10', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-10');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Theme Management (Dark / Light mode)
export function initThemeToggle() {
  const themeBtn = document.getElementById('themeToggleBtn');
  const currentTheme = localStorage.getItem('theme') || 'dark';

  if (currentTheme === 'light') {
    document.documentElement.classList.add('light-theme');
    if (themeBtn) themeBtn.innerHTML = '<i class="fas font-medium fa-moon text-amber-400"></i>';
  } else {
    document.documentElement.classList.remove('light-theme');
    if (themeBtn) themeBtn.innerHTML = '<i class="fas font-medium fa-sun text-amber-300"></i>';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      document.documentElement.classList.toggle('light-theme');
      const isLight = document.documentElement.classList.contains('light-theme');
      localStorage.setItem('theme', isLight ? 'light' : 'dark');
      themeBtn.innerHTML = isLight 
        ? '<i class="fas font-medium fa-moon text-amber-400"></i>' 
        : '<i class="fas font-medium fa-sun text-amber-300"></i>';
    });
  }
}

// Mobile Menu Toggle
export function initMobileMenu() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('mobileNavMenu');
  if (menuBtn && navMenu) {
    menuBtn.addEventListener('click', () => {
      navMenu.classList.toggle('hidden');
    });
  }
}

// Load Hero & About Section Profile Data
export function loadProfileData() {
  const updateUI = (data) => {
    if (!data) return;
    
    // Hero elements
    const heroName = document.getElementById('heroName');
    const heroTitle = document.getElementById('heroTitle');
    const heroBio = document.getElementById('heroBio');
    const heroImg = document.getElementById('heroImg');

    if (heroName) heroName.textContent = data.name || "RAJA S K";
    if (heroTitle) heroTitle.textContent = data.title || "BE CSE Student | Web Developer";
    if (heroBio) heroBio.textContent = data.bio || "";
    if (heroImg && data.profileImage) {
      heroImg.src = data.profileImage;
      heroImg.onerror = () => handleImageError(heroImg);
    }

    // About Section
    const aboutName = document.getElementById('aboutName');
    const aboutDegree = document.getElementById('aboutDegree');
    const aboutBio = document.getElementById('aboutBio');
    const aboutObjective = document.getElementById('aboutObjective');
    const aboutImg = document.getElementById('aboutImg');
    const aboutEmail = document.getElementById('aboutEmail');
    const aboutPhone = document.getElementById('aboutPhone');
    const aboutLocation = document.getElementById('aboutLocation');

    if (aboutName) aboutName.textContent = data.name || "RAJA S K";
    if (aboutDegree) aboutDegree.textContent = data.title || "BE Computer Science & Engineering Student";
    if (aboutBio) aboutBio.textContent = data.about || data.bio || "";
    if (aboutObjective) aboutObjective.textContent = data.careerObjective || "";
    if (aboutEmail) aboutEmail.textContent = data.email || "rajask.dev@gmail.com";
    if (aboutPhone) aboutPhone.textContent = data.phone || "";
    if (aboutLocation) aboutLocation.textContent = data.location || "";
    if (aboutImg && data.profileImage) {
      aboutImg.src = data.profileImage;
      aboutImg.onerror = () => handleImageError(aboutImg);
    }

    // Resume buttons across the site
    const resumeBtns = document.querySelectorAll('.download-resume-btn');
    resumeBtns.forEach(btn => {
      if (data.resumeUrl) {
        btn.href = data.resumeUrl;
        btn.target = "_blank";
      } else {
        btn.href = "#";
      }
    });
  };

  if (isFirebaseConfigured() && db) {
    const profileRef = ref(db, 'profile');
    onValue(profileRef, (snapshot) => {
      if (snapshot.exists()) {
        updateUI(snapshot.val());
      } else {
        updateUI(fallbackData.profile);
      }
    }, () => {
      updateUI(fallbackData.profile);
    });
  } else {
    updateUI(fallbackData.profile);
  }
}

// Load Social Links
export function loadSocialLinks() {
  const updateUI = (links) => {
    if (!links) return;
    const githubLink = document.querySelectorAll('.social-github');
    const linkedinLink = document.querySelectorAll('.social-linkedin');
    const instagramLink = document.querySelectorAll('.social-instagram');
    const emailLink = document.querySelectorAll('.social-email');

    githubLink.forEach(el => el.href = links.github || '#');
    linkedinLink.forEach(el => el.href = links.linkedin || '#');
    instagramLink.forEach(el => el.href = links.instagram || '#');
    emailLink.forEach(el => el.href = links.email ? (links.email.startsWith('mailto:') ? links.email : `mailto:${links.email}`) : '#');
  };

  if (isFirebaseConfigured() && db) {
    const socialRef = ref(db, 'socialLinks');
    onValue(socialRef, (snapshot) => {
      if (snapshot.exists()) {
        updateUI(snapshot.val());
      } else {
        updateUI(fallbackData.socialLinks);
      }
    });
  } else {
    updateUI(fallbackData.socialLinks);
  }
}

// Load Education Section
export function loadEducationTimeline() {
  const container = document.getElementById('educationContainer');
  if (!container) return;

  const render = (data) => {
    if (!data || Object.keys(data).length === 0) {
      container.innerHTML = `<p class="text-slate-400 text-center py-6">No education records added yet.</p>`;
      return;
    }

    const items = Object.values(data);
    container.innerHTML = items.map((item, idx) => `
      <div class="relative pl-8 pb-8 border-l-2 border-slate-700/60 last:pb-0 group">
        <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-cyan-500 group-hover:scale-125 transition-transform duration-300 shadow-[0_0_10px_rgba(0,240,255,0.6)]"></div>
        <div class="glass-card p-6 rounded-2xl border border-slate-800 card-hover">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h4 class="text-xl font-bold text-white">${item.degree}</h4>
            <span class="px-3 py-1 text-xs font-semibold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">${item.startYear} - ${item.endYear}</span>
          </div>
          <p class="text-purple-400 font-medium mb-1"><i class="fas fa-university mr-2"></i>${item.institution}</p>
          ${item.cgpa ? `<p class="text-sm text-slate-300 mb-3"><span class="font-semibold text-cyan-300">Grade / CGPA:</span> ${item.cgpa}</p>` : ''}
          <p class="text-slate-400 text-sm leading-relaxed">${item.description || ''}</p>
        </div>
      </div>
    `).join('');
  };

  if (isFirebaseConfigured() && db) {
    const eduRef = ref(db, 'education');
    onValue(eduRef, (snapshot) => {
      if (snapshot.exists()) {
        render(snapshot.val());
      } else {
        render(fallbackData.education);
      }
    });
  } else {
    render(fallbackData.education);
  }
}

// Load Experience Section
export function loadExperienceTimeline() {
  const container = document.getElementById('experienceContainer');
  if (!container) return;

  const render = (data) => {
    if (!data || Object.keys(data).length === 0) {
      container.innerHTML = `<p class="text-slate-400 text-center py-6">No experience records added yet.</p>`;
      return;
    }

    const items = Object.values(data);
    container.innerHTML = items.map((item) => `
      <div class="relative pl-8 pb-8 border-l-2 border-slate-700/60 last:pb-0 group">
        <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-purple-500 group-hover:scale-125 transition-transform duration-300 shadow-[0_0_10px_rgba(139,92,246,0.6)]"></div>
        <div class="glass-card p-6 rounded-2xl border border-slate-800 card-hover">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h4 class="text-xl font-bold text-white">${item.role}</h4>
            <span class="px-3 py-1 text-xs font-semibold rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">${item.startDate} to ${item.endDate}</span>
          </div>
          <p class="text-cyan-400 font-medium mb-2"><i class="fas fa-building mr-2"></i>${item.company} <span class="text-xs text-slate-400 ml-2">(${item.type || 'Internship'})</span></p>
          <p class="text-slate-400 text-sm leading-relaxed mb-4">${item.description || ''}</p>
          <div class="flex flex-wrap gap-3">
            ${item.companyUrl && item.companyUrl !== '#' ? `<a href="${item.companyUrl}" target="_blank" class="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"><i class="fas fa-external-link-alt mr-1"></i> Company Website</a>` : ''}
            ${item.certificateUrl && item.certificateUrl !== '#' ? `<a href="${item.certificateUrl}" target="_blank" class="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-purple-400 transition-colors"><i class="fas fa-award mr-1"></i> Certificate</a>` : ''}
          </div>
        </div>
      </div>
    `).join('');
  };

  if (isFirebaseConfigured() && db) {
    const expRef = ref(db, 'experience');
    onValue(expRef, (snapshot) => {
      if (snapshot.exists()) {
        render(snapshot.val());
      } else {
        render(fallbackData.experience);
      }
    });
  } else {
    render(fallbackData.experience);
  }
}

// Global initialization on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileMenu();
  loadProfileData();
  loadSocialLinks();
  loadEducationTimeline();
  loadExperienceTimeline();
});
