// Complete Admin Dashboard Logic & Realtime DB CRUD Operations
import { db, isFirebaseConfigured } from './firebase-config.js';
import { requireAdminAuth, logoutAdmin } from './auth.js';
import { ref, onValue, set, push, update, remove, get } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { showToast, DEFAULT_PLACEHOLDER_IMAGE } from './portfolio.js';

// Cache for global application data
let state = {
  profile: {},
  skills: {},
  projects: {},
  certificates: {},
  education: {},
  experience: {},
  socialLinks: {},
  contactMessages: {}
};

let currentDeleteCallback = null;

// Initialize Admin UI & Listeners
function initAdminPanel() {
  initTabNavigation();
  initLogout();
  initImagePreviews();
  initModalHandlers();
  initSearchAndFilters();
  bindFormSubmissions();
  
  if (isFirebaseConfigured() && db) {
    attachRealtimeListeners();
  } else {
    showToast("Firebase Config is not yet updated with your project credentials.", "info");
    renderDashboardMetrics();
  }
}

// ----------------------------------------------------
// REALTIME LISTENERS
// ----------------------------------------------------
function attachRealtimeListeners() {
  // Profile
  onValue(ref(db, 'profile'), (snap) => {
    state.profile = snap.exists() ? snap.val() : {};
    populateProfileForm();
    populateResumeForm();
    renderDashboardMetrics();
  });

  // Skills
  onValue(ref(db, 'skills'), (snap) => {
    state.skills = snap.exists() ? snap.val() : {};
    renderSkillsTable();
    renderDashboardMetrics();
  });

  // Projects
  onValue(ref(db, 'projects'), (snap) => {
    state.projects = snap.exists() ? snap.val() : {};
    renderProjectsTable();
    renderDashboardMetrics();
  });

  // Certificates
  onValue(ref(db, 'certificates'), (snap) => {
    state.certificates = snap.exists() ? snap.val() : {};
    renderCertificatesTable();
    renderDashboardMetrics();
  });

  // Education
  onValue(ref(db, 'education'), (snap) => {
    state.education = snap.exists() ? snap.val() : {};
    renderEducationTable();
    renderDashboardMetrics();
  });

  // Experience
  onValue(ref(db, 'experience'), (snap) => {
    state.experience = snap.exists() ? snap.val() : {};
    renderExperienceTable();
    renderDashboardMetrics();
  });

  // Social Links
  onValue(ref(db, 'socialLinks'), (snap) => {
    state.socialLinks = snap.exists() ? snap.val() : {};
    populateSocialForm();
  });

  // Messages
  onValue(ref(db, 'contactMessages'), (snap) => {
    state.contactMessages = snap.exists() ? snap.val() : {};
    renderMessagesTable();
    renderDashboardMetrics();
  });
}

// ----------------------------------------------------
// DASHBOARD METRICS COUNTER
// ----------------------------------------------------
function renderDashboardMetrics() {
  const projCount = Object.keys(state.projects).length;
  const skillCount = Object.keys(state.skills).length;
  const certCount = Object.keys(state.certificates).length;
  const eduCount = Object.keys(state.education).length;
  const expCount = Object.keys(state.experience).length;
  
  const messagesArr = Object.values(state.contactMessages);
  const msgCount = messagesArr.length;
  const unreadCount = messagesArr.filter(m => !m.read).length;

  document.getElementById('metricProjects') && (document.getElementById('metricProjects').textContent = projCount);
  document.getElementById('metricSkills') && (document.getElementById('metricSkills').textContent = skillCount);
  document.getElementById('metricCertificates') && (document.getElementById('metricCertificates').textContent = certCount);
  document.getElementById('metricEducation') && (document.getElementById('metricEducation').textContent = eduCount);
  document.getElementById('metricExperience') && (document.getElementById('metricExperience').textContent = expCount);
  document.getElementById('metricMessages') && (document.getElementById('metricMessages').textContent = `${msgCount} (${unreadCount} Unread)`);
}

// ----------------------------------------------------
// TAB NAVIGATION
// ----------------------------------------------------
function initTabNavigation() {
  const tabLinks = document.querySelectorAll('.admin-tab-link');
  const tabContents = document.querySelectorAll('.admin-tab-content');

  tabLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = link.getAttribute('data-tab');

      tabLinks.forEach(l => {
        l.classList.remove('bg-cyan-500/10', 'text-cyan-400', 'border-cyan-500');
        l.classList.add('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/50');
      });

      link.classList.remove('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/50');
      link.classList.add('bg-cyan-500/10', 'text-cyan-400', 'border-cyan-500');

      tabContents.forEach(content => {
        content.classList.add('hidden');
        if (content.id === `tab-${targetTab}`) {
          content.classList.remove('hidden');
        }
      });

      // Close mobile sidebar if open
      const sidebar = document.getElementById('adminSidebar');
      if (sidebar && !sidebar.classList.contains('hidden') && window.innerWidth < 1024) {
        sidebar.classList.add('hidden');
      }
    });
  });
}

function initLogout() {
  const btn = document.getElementById('adminLogoutBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      logoutAdmin();
    });
  }
}

// ----------------------------------------------------
// LIVE IMAGE URL PREVIEW SYSTEM
// ----------------------------------------------------
function initImagePreviews() {
  const inputs = document.querySelectorAll('.image-url-input');
  inputs.forEach(input => {
    const previewId = input.getAttribute('data-preview');
    const previewBox = document.getElementById(previewId);

    if (input && previewBox) {
      input.addEventListener('input', () => {
        const url = input.value.trim();
        if (url) {
          const tempImg = new Image();
          tempImg.onload = () => {
            previewBox.style.backgroundImage = `url('${url}')`;
            previewBox.innerHTML = `<span class="px-2 py-1 bg-emerald-500/80 text-white text-xs font-semibold rounded-md shadow">Preview Loaded</span>`;
          };
          tempImg.onerror = () => {
            previewBox.style.backgroundImage = 'none';
            previewBox.innerHTML = `<span class="px-2 py-1 bg-rose-500/80 text-white text-xs font-semibold rounded-md shadow">Unable to load image URL</span>`;
          };
          tempImg.src = url;
        } else {
          previewBox.style.backgroundImage = 'none';
          previewBox.innerHTML = `<span class="text-xs text-slate-500">Image Preview Window</span>`;
        }
      });
    }
  });
}

// ----------------------------------------------------
// CONFIRMATION MODAL SYSTEM
// ----------------------------------------------------
function openDeleteModal(message, onConfirm) {
  const modal = document.getElementById('confirmDeleteModal');
  const msgEl = document.getElementById('confirmDeleteMessage');
  const confirmBtn = document.getElementById('confirmDeleteBtn');

  if (modal && msgEl && confirmBtn) {
    msgEl.textContent = message;
    currentDeleteCallback = onConfirm;
    modal.classList.remove('hidden');
  }
}

function initModalHandlers() {
  const modal = document.getElementById('confirmDeleteModal');
  const cancelBtn = document.getElementById('cancelDeleteBtn');
  const confirmBtn = document.getElementById('confirmDeleteBtn');

  if (cancelBtn && modal) {
    cancelBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
      currentDeleteCallback = null;
    });
  }

  if (confirmBtn && modal) {
    confirmBtn.addEventListener('click', async () => {
      if (currentDeleteCallback) {
        await currentDeleteCallback();
      }
      modal.classList.add('hidden');
      currentDeleteCallback = null;
    });
  }
}

// ----------------------------------------------------
// PROFILE MANAGEMENT
// ----------------------------------------------------
function populateProfileForm() {
  const data = state.profile || {};
  document.getElementById('profName') && (document.getElementById('profName').value = data.name || '');
  document.getElementById('profTitle') && (document.getElementById('profTitle').value = data.title || '');
  document.getElementById('profBio') && (document.getElementById('profBio').value = data.bio || '');
  document.getElementById('profAbout') && (document.getElementById('profAbout').value = data.about || '');
  document.getElementById('profImage') && (document.getElementById('profImage').value = data.profileImage || '');
  document.getElementById('profEmail') && (document.getElementById('profEmail').value = data.email || '');
  document.getElementById('profPhone') && (document.getElementById('profPhone').value = data.phone || '');
  document.getElementById('profLocation') && (document.getElementById('profLocation').value = data.location || '');
  document.getElementById('profObjective') && (document.getElementById('profObjective').value = data.careerObjective || '');

  // Trigger preview
  const imgInput = document.getElementById('profImage');
  if (imgInput) imgInput.dispatchEvent(new Event('input'));
}

async function saveProfile(e) {
  e.preventDefault();
  const payload = {
    name: document.getElementById('profName').value.trim(),
    title: document.getElementById('profTitle').value.trim(),
    bio: document.getElementById('profBio').value.trim(),
    about: document.getElementById('profAbout').value.trim(),
    profileImage: document.getElementById('profImage').value.trim(),
    email: document.getElementById('profEmail').value.trim(),
    phone: document.getElementById('profPhone').value.trim(),
    location: document.getElementById('profLocation').value.trim(),
    careerObjective: document.getElementById('profObjective').value.trim(),
    resumeUrl: state.profile.resumeUrl || ''
  };

  if (!isFirebaseConfigured()) {
    state.profile = payload;
    showToast("Profile saved in local demo state! (Configure Firebase to save live)", "info");
    return;
  }

  try {
    await set(ref(db, 'profile'), payload);
    showToast("Profile details updated successfully!", "success");
  } catch (err) {
    showToast("Failed to save profile: " + err.message, "error");
  }
}

// ----------------------------------------------------
// RESUME URL MANAGEMENT
// ----------------------------------------------------
function populateResumeForm() {
  document.getElementById('resumeUrlInput') && (document.getElementById('resumeUrlInput').value = state.profile.resumeUrl || '');
}

async function saveResumeUrl(e) {
  e.preventDefault();
  const url = document.getElementById('resumeUrlInput').value.trim();

  if (!isFirebaseConfigured()) {
    state.profile.resumeUrl = url;
    showToast("Resume URL updated in local state!", "info");
    return;
  }

  try {
    await update(ref(db, 'profile'), { resumeUrl: url });
    showToast("Resume URL saved successfully!", "success");
  } catch (err) {
    showToast("Failed to update resume URL: " + err.message, "error");
  }
}

// ----------------------------------------------------
// SOCIAL LINKS MANAGEMENT
// ----------------------------------------------------
function populateSocialForm() {
  const data = state.socialLinks || {};
  document.getElementById('socialGithub') && (document.getElementById('socialGithub').value = data.github || '');
  document.getElementById('socialLinkedin') && (document.getElementById('socialLinkedin').value = data.linkedin || '');
  document.getElementById('socialInstagram') && (document.getElementById('socialInstagram').value = data.instagram || '');
  document.getElementById('socialEmail') && (document.getElementById('socialEmail').value = data.email || '');
  document.getElementById('socialOther') && (document.getElementById('socialOther').value = data.other || '');
}

async function saveSocialLinks(e) {
  e.preventDefault();
  const payload = {
    github: document.getElementById('socialGithub').value.trim(),
    linkedin: document.getElementById('socialLinkedin').value.trim(),
    instagram: document.getElementById('socialInstagram').value.trim(),
    email: document.getElementById('socialEmail').value.trim(),
    other: document.getElementById('socialOther').value.trim()
  };

  if (!isFirebaseConfigured()) {
    state.socialLinks = payload;
    showToast("Social links saved in local state!", "info");
    return;
  }

  try {
    await set(ref(db, 'socialLinks'), payload);
    showToast("Social links updated successfully!", "success");
  } catch (err) {
    showToast("Error updating social links: " + err.message, "error");
  }
}

// ----------------------------------------------------
// PROJECTS CRUD
// ----------------------------------------------------
function renderProjectsTable(filterQuery = '') {
  const container = document.getElementById('projectsTableBody');
  if (!container) return;

  let entries = Object.keys(state.projects).map(k => ({ id: k, ...state.projects[k] }));

  if (filterQuery) {
    const q = filterQuery.toLowerCase();
    entries = entries.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }

  if (entries.length === 0) {
    container.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-slate-500">No projects found. Click "+ Add Project" to create one.</td></tr>`;
    return;
  }

  container.innerHTML = entries.map(p => `
    <tr class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors">
      <td class="px-6 py-4 flex items-center space-x-3">
        <img src="${p.imageUrl}" class="w-10 h-10 rounded-lg object-cover bg-slate-900" onerror="this.src='${DEFAULT_PLACEHOLDER_IMAGE}'" />
        <div>
          <div class="font-bold text-white">${p.title}</div>
          <div class="text-xs text-slate-400">${p.technologies || ''}</div>
        </div>
      </td>
      <td class="px-6 py-4 text-sm text-cyan-400 font-medium">${p.category || 'General'}</td>
      <td class="px-6 py-4">
        <span class="px-2.5 py-1 text-xs rounded-full font-semibold ${p.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400'}">${p.status || 'Active'}</span>
      </td>
      <td class="px-6 py-4 text-sm">
        ${p.featured ? '<span class="text-amber-400 text-xs font-bold"><i class="fas fa-star mr-1"></i>Yes</span>' : '<span class="text-slate-500 text-xs">No</span>'}
      </td>
      <td class="px-6 py-4 text-right space-x-2">
        <button onclick="window.editProject('${p.id}')" class="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold transition-all">Edit</button>
        <button onclick="window.deleteProjectPrompt('${p.id}', '${p.title.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-all">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.editProject = function(id) {
  const p = state.projects[id];
  if (!p) return;

  document.getElementById('projEditId').value = id;
  document.getElementById('projFormTitle').value = p.title || '';
  document.getElementById('projFormCategory').value = p.category || 'Web';
  document.getElementById('projFormTech').value = p.technologies || '';
  document.getElementById('projFormImage').value = p.imageUrl || '';
  document.getElementById('projFormGithub').value = p.githubUrl || '';
  document.getElementById('projFormDemo').value = p.liveDemoUrl || '';
  document.getElementById('projFormStatus').value = p.status || 'Active';
  document.getElementById('projFormFeatured').checked = p.featured === true || p.featured === 'true';
  document.getElementById('projFormDesc').value = p.description || '';

  // Image preview
  document.getElementById('projFormImage').dispatchEvent(new Event('input'));
  document.getElementById('projectModalTitle').textContent = "Edit Project";
  document.getElementById('projectModal').classList.remove('hidden');
};

window.deleteProjectPrompt = function(id, title) {
  openDeleteModal(`Are you sure you want to delete project "${title}"?`, async () => {
    if (isFirebaseConfigured()) {
      await remove(ref(db, `projects/${id}`));
    } else {
      delete state.projects[id];
      renderProjectsTable();
    }
    showToast(`Project "${title}" deleted successfully.`, "success");
  });
};

async function saveProjectModalForm(e) {
  e.preventDefault();
  const id = document.getElementById('projEditId').value;
  const payload = {
    title: document.getElementById('projFormTitle').value.trim(),
    category: document.getElementById('projFormCategory').value,
    technologies: document.getElementById('projFormTech').value.trim(),
    imageUrl: document.getElementById('projFormImage').value.trim(),
    githubUrl: document.getElementById('projFormGithub').value.trim(),
    liveDemoUrl: document.getElementById('projFormDemo').value.trim(),
    status: document.getElementById('projFormStatus').value,
    featured: document.getElementById('projFormFeatured').checked,
    description: document.getElementById('projFormDesc').value.trim()
  };

  if (!payload.title || !payload.imageUrl) {
    showToast("Title and Image URL are required.", "error");
    return;
  }

  if (isFirebaseConfigured()) {
    try {
      if (id) {
        await update(ref(db, `projects/${id}`), payload);
        showToast("Project updated successfully!", "success");
      } else {
        await push(ref(db, 'projects'), { ...payload, createdAt: Date.now() });
        showToast("New project added successfully!", "success");
      }
    } catch (err) {
      showToast("Error saving project: " + err.message, "error");
      return;
    }
  } else {
    const projId = id || 'proj_' + Date.now();
    state.projects[projId] = payload;
    renderProjectsTable();
    showToast("Project saved locally!", "info");
  }

  document.getElementById('projectModal').classList.add('hidden');
}

// ----------------------------------------------------
// SKILLS CRUD
// ----------------------------------------------------
function renderSkillsTable() {
  const container = document.getElementById('skillsTableBody');
  if (!container) return;

  const entries = Object.keys(state.skills).map(k => ({ id: k, ...state.skills[k] }));

  if (entries.length === 0) {
    container.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-slate-500">No skills added yet.</td></tr>`;
    return;
  }

  container.innerHTML = entries.map(s => `
    <tr class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors">
      <td class="px-6 py-4 flex items-center space-x-3">
        <i class="${s.icon || 'fas fa-code'} text-cyan-400 text-lg"></i>
        <span class="font-bold text-white">${s.name}</span>
      </td>
      <td class="px-6 py-4 text-sm text-slate-300">${s.category || 'Programming'}</td>
      <td class="px-6 py-4">
        <div class="flex items-center space-x-3">
          <span class="text-xs font-bold font-mono text-cyan-400 w-8">${s.percentage}%</span>
          <div class="w-24 bg-slate-800 rounded-full h-1.5">
            <div class="bg-cyan-400 h-1.5 rounded-full" style="width: ${s.percentage}%"></div>
          </div>
        </div>
      </td>
      <td class="px-6 py-4 text-sm text-slate-400 font-mono">${s.displayOrder || 99}</td>
      <td class="px-6 py-4 text-right space-x-2">
        <button onclick="window.editSkill('${s.id}')" class="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold transition-all">Edit</button>
        <button onclick="window.deleteSkillPrompt('${s.id}', '${s.name.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-all">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.editSkill = function(id) {
  const s = state.skills[id];
  if (!s) return;

  document.getElementById('skillEditId').value = id;
  document.getElementById('skillNameInput').value = s.name || '';
  document.getElementById('skillCategorySelect').value = s.category || 'Programming';
  document.getElementById('skillPercentInput').value = s.percentage || 80;
  document.getElementById('skillIconInput').value = s.icon || 'fas fa-code';
  document.getElementById('skillOrderInput').value = s.displayOrder || 1;

  document.getElementById('skillModalTitle').textContent = "Edit Skill";
  document.getElementById('skillModal').classList.remove('hidden');
};

window.deleteSkillPrompt = function(id, name) {
  openDeleteModal(`Are you sure you want to delete skill "${name}"?`, async () => {
    if (isFirebaseConfigured()) {
      await remove(ref(db, `skills/${id}`));
    } else {
      delete state.skills[id];
      renderSkillsTable();
    }
    showToast(`Skill "${name}" deleted.`, "success");
  });
};

async function saveSkillModalForm(e) {
  e.preventDefault();
  const id = document.getElementById('skillEditId').value;
  const pct = parseInt(document.getElementById('skillPercentInput').value, 10);

  if (isNaN(pct) || pct < 0 || pct > 100) {
    showToast("Skill percentage must be between 0 and 100.", "error");
    return;
  }

  const payload = {
    name: document.getElementById('skillNameInput').value.trim(),
    category: document.getElementById('skillCategorySelect').value,
    percentage: pct,
    icon: document.getElementById('skillIconInput').value.trim() || 'fas fa-code',
    displayOrder: parseInt(document.getElementById('skillOrderInput').value, 10) || 99
  };

  if (!payload.name) {
    showToast("Skill name is required.", "error");
    return;
  }

  if (isFirebaseConfigured()) {
    try {
      if (id) {
        await update(ref(db, `skills/${id}`), payload);
      } else {
        await push(ref(db, 'skills'), payload);
      }
      showToast("Skill saved successfully!", "success");
    } catch (err) {
      showToast("Error saving skill: " + err.message, "error");
      return;
    }
  } else {
    const sId = id || 'skill_' + Date.now();
    state.skills[sId] = payload;
    renderSkillsTable();
    showToast("Skill saved locally!", "info");
  }

  document.getElementById('skillModal').classList.add('hidden');
}

// ----------------------------------------------------
// CERTIFICATES CRUD
// ----------------------------------------------------
function renderCertificatesTable() {
  const container = document.getElementById('certificatesTableBody');
  if (!container) return;

  const entries = Object.keys(state.certificates).map(k => ({ id: k, ...state.certificates[k] }));

  if (entries.length === 0) {
    container.innerHTML = `<tr><td colspan="4" class="px-6 py-8 text-center text-slate-500">No certificates found.</td></tr>`;
    return;
  }

  container.innerHTML = entries.map(c => `
    <tr class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors">
      <td class="px-6 py-4 flex items-center space-x-3">
        <img src="${c.imageUrl}" class="w-10 h-10 rounded-lg object-cover bg-slate-900" onerror="this.src='${DEFAULT_PLACEHOLDER_IMAGE}'" />
        <div>
          <div class="font-bold text-white">${c.title}</div>
          <div class="text-xs text-purple-400">${c.organization}</div>
        </div>
      </td>
      <td class="px-6 py-4 text-sm text-slate-300 font-mono">${c.issueDate || 'N/A'}</td>
      <td class="px-6 py-4 text-sm">
        ${c.credentialUrl ? `<a href="${c.credentialUrl}" target="_blank" class="text-xs font-semibold text-cyan-400 hover:underline">View Credential</a>` : '<span class="text-slate-500 text-xs">No link</span>'}
      </td>
      <td class="px-6 py-4 text-right space-x-2">
        <button onclick="window.editCertificate('${c.id}')" class="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold transition-all">Edit</button>
        <button onclick="window.deleteCertificatePrompt('${c.id}', '${c.title.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-all">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.editCertificate = function(id) {
  const c = state.certificates[id];
  if (!c) return;

  document.getElementById('certEditId').value = id;
  document.getElementById('certTitleInput').value = c.title || '';
  document.getElementById('certOrgInput').value = c.organization || '';
  document.getElementById('certDateInput').value = c.issueDate || '';
  document.getElementById('certImageInput').value = c.imageUrl || '';
  document.getElementById('certUrlInput').value = c.credentialUrl || '';
  document.getElementById('certDescInput').value = c.description || '';

  document.getElementById('certImageInput').dispatchEvent(new Event('input'));
  document.getElementById('certificateModalTitle').textContent = "Edit Certificate";
  document.getElementById('certificateModal').classList.remove('hidden');
};

window.deleteCertificatePrompt = function(id, title) {
  openDeleteModal(`Are you sure you want to delete certificate "${title}"?`, async () => {
    if (isFirebaseConfigured()) {
      await remove(ref(db, `certificates/${id}`));
    } else {
      delete state.certificates[id];
      renderCertificatesTable();
    }
    showToast(`Certificate deleted.`, "success");
  });
};

async function saveCertificateModalForm(e) {
  e.preventDefault();
  const id = document.getElementById('certEditId').value;

  const payload = {
    title: document.getElementById('certTitleInput').value.trim(),
    organization: document.getElementById('certOrgInput').value.trim(),
    issueDate: document.getElementById('certDateInput').value.trim(),
    imageUrl: document.getElementById('certImageInput').value.trim(),
    credentialUrl: document.getElementById('certUrlInput').value.trim(),
    description: document.getElementById('certDescInput').value.trim()
  };

  if (!payload.title || !payload.imageUrl) {
    showToast("Title and Image URL are required.", "error");
    return;
  }

  if (isFirebaseConfigured()) {
    try {
      if (id) {
        await update(ref(db, `certificates/${id}`), payload);
      } else {
        await push(ref(db, 'certificates'), payload);
      }
      showToast("Certificate saved successfully!", "success");
    } catch (err) {
      showToast("Error saving certificate: " + err.message, "error");
      return;
    }
  } else {
    const cId = id || 'cert_' + Date.now();
    state.certificates[cId] = payload;
    renderCertificatesTable();
    showToast("Certificate saved locally!", "info");
  }

  document.getElementById('certificateModal').classList.add('hidden');
}

// ----------------------------------------------------
// EDUCATION CRUD
// ----------------------------------------------------
function renderEducationTable() {
  const container = document.getElementById('educationTableBody');
  if (!container) return;

  const entries = Object.keys(state.education).map(k => ({ id: k, ...state.education[k] }));

  if (entries.length === 0) {
    container.innerHTML = `<tr><td colspan="4" class="px-6 py-8 text-center text-slate-500">No education records found.</td></tr>`;
    return;
  }

  container.innerHTML = entries.map(e => `
    <tr class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors">
      <td class="px-6 py-4">
        <div class="font-bold text-white">${e.degree}</div>
        <div class="text-xs text-cyan-400">${e.institution}</div>
      </td>
      <td class="px-6 py-4 text-sm text-slate-300 font-mono">${e.startYear} - ${e.endYear}</td>
      <td class="px-6 py-4 text-sm text-slate-300">${e.cgpa || 'N/A'}</td>
      <td class="px-6 py-4 text-right space-x-2">
        <button onclick="window.editEducation('${e.id}')" class="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold transition-all">Edit</button>
        <button onclick="window.deleteEducationPrompt('${e.id}', '${e.degree.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-all">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.editEducation = function(id) {
  const e = state.education[id];
  if (!e) return;

  document.getElementById('eduEditId').value = id;
  document.getElementById('eduDegreeInput').value = e.degree || '';
  document.getElementById('eduInstInput').value = e.institution || '';
  document.getElementById('eduStartInput').value = e.startYear || '';
  document.getElementById('eduEndInput').value = e.endYear || '';
  document.getElementById('eduCgpaInput').value = e.cgpa || '';
  document.getElementById('eduDescInput').value = e.description || '';

  document.getElementById('educationModalTitle').textContent = "Edit Education";
  document.getElementById('educationModal').classList.remove('hidden');
};

window.deleteEducationPrompt = function(id, degree) {
  openDeleteModal(`Are you sure you want to delete education record "${degree}"?`, async () => {
    if (isFirebaseConfigured()) {
      await remove(ref(db, `education/${id}`));
    } else {
      delete state.education[id];
      renderEducationTable();
    }
    showToast("Education record deleted.", "success");
  });
};

async function saveEducationModalForm(e) {
  e.preventDefault();
  const id = document.getElementById('eduEditId').value;

  const payload = {
    degree: document.getElementById('eduDegreeInput').value.trim(),
    institution: document.getElementById('eduInstInput').value.trim(),
    startYear: document.getElementById('eduStartInput').value.trim(),
    endYear: document.getElementById('eduEndInput').value.trim(),
    cgpa: document.getElementById('eduCgpaInput').value.trim(),
    description: document.getElementById('eduDescInput').value.trim()
  };

  if (!payload.degree || !payload.institution) {
    showToast("Degree and Institution are required.", "error");
    return;
  }

  if (isFirebaseConfigured()) {
    try {
      if (id) {
        await update(ref(db, `education/${id}`), payload);
      } else {
        await push(ref(db, 'education'), payload);
      }
      showToast("Education saved successfully!", "success");
    } catch (err) {
      showToast("Error saving education: " + err.message, "error");
      return;
    }
  } else {
    const eId = id || 'edu_' + Date.now();
    state.education[eId] = payload;
    renderEducationTable();
    showToast("Education saved locally!", "info");
  }

  document.getElementById('educationModal').classList.add('hidden');
}

// ----------------------------------------------------
// EXPERIENCE CRUD
// ----------------------------------------------------
function renderExperienceTable() {
  const container = document.getElementById('experienceTableBody');
  if (!container) return;

  const entries = Object.keys(state.experience).map(k => ({ id: k, ...state.experience[k] }));

  if (entries.length === 0) {
    container.innerHTML = `<tr><td colspan="4" class="px-6 py-8 text-center text-slate-500">No experience records found.</td></tr>`;
    return;
  }

  container.innerHTML = entries.map(exp => `
    <tr class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors">
      <td class="px-6 py-4">
        <div class="font-bold text-white">${exp.role}</div>
        <div class="text-xs text-purple-400">${exp.company} (${exp.type || 'Internship'})</div>
      </td>
      <td class="px-6 py-4 text-sm text-slate-300 font-mono">${exp.startDate} - ${exp.endDate}</td>
      <td class="px-6 py-4 text-sm">
        ${exp.companyUrl ? `<a href="${exp.companyUrl}" target="_blank" class="text-xs text-cyan-400 hover:underline">Link</a>` : '<span class="text-slate-500 text-xs">N/A</span>'}
      </td>
      <td class="px-6 py-4 text-right space-x-2">
        <button onclick="window.editExperience('${exp.id}')" class="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold transition-all">Edit</button>
        <button onclick="window.deleteExperiencePrompt('${exp.id}', '${exp.role.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-all">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.editExperience = function(id) {
  const exp = state.experience[id];
  if (!exp) return;

  document.getElementById('expEditId').value = id;
  document.getElementById('expCompanyInput').value = exp.company || '';
  document.getElementById('expRoleInput').value = exp.role || '';
  document.getElementById('expTypeInput').value = exp.type || 'Internship';
  document.getElementById('expStartInput').value = exp.startDate || '';
  document.getElementById('expEndInput').value = exp.endDate || '';
  document.getElementById('expCompUrlInput').value = exp.companyUrl || '';
  document.getElementById('expCertUrlInput').value = exp.certificateUrl || '';
  document.getElementById('expDescInput').value = exp.description || '';

  document.getElementById('experienceModalTitle').textContent = "Edit Experience";
  document.getElementById('experienceModal').classList.remove('hidden');
};

window.deleteExperiencePrompt = function(id, role) {
  openDeleteModal(`Are you sure you want to delete experience record "${role}"?`, async () => {
    if (isFirebaseConfigured()) {
      await remove(ref(db, `experience/${id}`));
    } else {
      delete state.experience[id];
      renderExperienceTable();
    }
    showToast("Experience record deleted.", "success");
  });
};

async function saveExperienceModalForm(e) {
  e.preventDefault();
  const id = document.getElementById('expEditId').value;

  const payload = {
    company: document.getElementById('expCompanyInput').value.trim(),
    role: document.getElementById('expRoleInput').value.trim(),
    type: document.getElementById('expTypeInput').value,
    startDate: document.getElementById('expStartInput').value.trim(),
    endDate: document.getElementById('expEndInput').value.trim(),
    companyUrl: document.getElementById('expCompUrlInput').value.trim(),
    certificateUrl: document.getElementById('expCertUrlInput').value.trim(),
    description: document.getElementById('expDescInput').value.trim()
  };

  if (!payload.company || !payload.role) {
    showToast("Company and Role are required.", "error");
    return;
  }

  if (isFirebaseConfigured()) {
    try {
      if (id) {
        await update(ref(db, `experience/${id}`), payload);
      } else {
        await push(ref(db, 'experience'), payload);
      }
      showToast("Experience saved successfully!", "success");
    } catch (err) {
      showToast("Error saving experience: " + err.message, "error");
      return;
    }
  } else {
    const expId = id || 'exp_' + Date.now();
    state.experience[expId] = payload;
    renderExperienceTable();
    showToast("Experience saved locally!", "info");
  }

  document.getElementById('experienceModal').classList.add('hidden');
}

// ----------------------------------------------------
// CONTACT MESSAGES MANAGEMENT
// ----------------------------------------------------
function renderMessagesTable() {
  const container = document.getElementById('messagesTableBody');
  if (!container) return;

  const entries = Object.keys(state.contactMessages).map(k => ({ id: k, ...state.contactMessages[k] }));

  if (entries.length === 0) {
    container.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-slate-500">No contact messages received.</td></tr>`;
    return;
  }

  // Sort latest first
  entries.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  container.innerHTML = entries.map(msg => `
    <tr class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors ${!msg.read ? 'bg-cyan-500/5 font-semibold' : ''}">
      <td class="px-6 py-4">
        <div class="text-white">${msg.name}</div>
        <div class="text-xs text-slate-400">${msg.email}</div>
      </td>
      <td class="px-6 py-4 text-sm text-slate-300">${msg.subject || 'General'}</td>
      <td class="px-6 py-4 text-xs text-slate-400 font-mono">${msg.date ? new Date(msg.date).toLocaleDateString() : 'N/A'}</td>
      <td class="px-6 py-4">
        <span class="px-2.5 py-1 text-xs rounded-full font-bold ${!msg.read ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-slate-800 text-slate-400'}">
          ${!msg.read ? 'Unread' : 'Read'}
        </span>
      </td>
      <td class="px-6 py-4 text-right space-x-2">
        <button onclick="window.viewMessage('${msg.id}')" class="px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold transition-all">View</button>
        <button onclick="window.deleteMessagePrompt('${msg.id}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-all">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.viewMessage = async function(id) {
  const msg = state.contactMessages[id];
  if (!msg) return;

  document.getElementById('msgDetailName').textContent = msg.name || 'N/A';
  document.getElementById('msgDetailEmail').textContent = msg.email || 'N/A';
  document.getElementById('msgDetailPhone').textContent = msg.phone || 'N/A';
  document.getElementById('msgDetailSubject').textContent = msg.subject || 'N/A';
  document.getElementById('msgDetailDate').textContent = msg.date ? new Date(msg.date).toLocaleString() : 'N/A';
  document.getElementById('msgDetailBody').textContent = msg.message || '';

  // Mark message as read
  if (!msg.read && isFirebaseConfigured()) {
    try {
      await update(ref(db, `contactMessages/${id}`), { read: true });
    } catch (err) {
      console.warn("Could not mark message read:", err);
    }
  } else if (!msg.read) {
    msg.read = true;
    renderMessagesTable();
  }

  document.getElementById('messageModal').classList.remove('hidden');
};

window.deleteMessagePrompt = function(id) {
  openDeleteModal("Are you sure you want to delete this message?", async () => {
    if (isFirebaseConfigured()) {
      await remove(ref(db, `contactMessages/${id}`));
    } else {
      delete state.contactMessages[id];
      renderMessagesTable();
    }
    showToast("Message deleted.", "success");
  });
};

// ----------------------------------------------------
// BIND FORM SUBMISSIONS & BUTTONS
// ----------------------------------------------------
function bindFormSubmissions() {
  document.getElementById('profileAdminForm')?.addEventListener('submit', saveProfile);
  document.getElementById('resumeAdminForm')?.addEventListener('submit', saveResumeUrl);
  document.getElementById('socialAdminForm')?.addEventListener('submit', saveSocialLinks);
  
  document.getElementById('projectFormModalInner')?.addEventListener('submit', saveProjectModalForm);
  document.getElementById('skillFormModalInner')?.addEventListener('submit', saveSkillModalForm);
  document.getElementById('certFormModalInner')?.addEventListener('submit', saveCertificateModalForm);
  document.getElementById('eduFormModalInner')?.addEventListener('submit', saveEducationModalForm);
  document.getElementById('expFormModalInner')?.addEventListener('submit', saveExperienceModalForm);

  // Add Item Open Modal Buttons
  document.getElementById('openAddProjectBtn')?.addEventListener('click', () => {
    document.getElementById('projEditId').value = '';
    document.getElementById('projectFormModalInner')?.reset();
    document.getElementById('projectModalTitle').textContent = "Add New Project";
    document.getElementById('projFormImage')?.dispatchEvent(new Event('input'));
    document.getElementById('projectModal')?.classList.remove('hidden');
  });

  document.getElementById('openAddSkillBtn')?.addEventListener('click', () => {
    document.getElementById('skillEditId').value = '';
    document.getElementById('skillFormModalInner')?.reset();
    document.getElementById('skillModalTitle').textContent = "Add New Skill";
    document.getElementById('skillModal')?.classList.remove('hidden');
  });

  document.getElementById('openAddCertBtn')?.addEventListener('click', () => {
    document.getElementById('certEditId').value = '';
    document.getElementById('certFormModalInner')?.reset();
    document.getElementById('certificateModalTitle').textContent = "Add New Certificate";
    document.getElementById('certImageInput')?.dispatchEvent(new Event('input'));
    document.getElementById('certificateModal')?.classList.remove('hidden');
  });

  document.getElementById('openAddEduBtn')?.addEventListener('click', () => {
    document.getElementById('eduEditId').value = '';
    document.getElementById('eduFormModalInner')?.reset();
    document.getElementById('educationModalTitle').textContent = "Add Education Record";
    document.getElementById('educationModal')?.classList.remove('hidden');
  });

  document.getElementById('openAddExpBtn')?.addEventListener('click', () => {
    document.getElementById('expEditId').value = '';
    document.getElementById('expFormModalInner')?.reset();
    document.getElementById('experienceModalTitle').textContent = "Add Experience Record";
    document.getElementById('experienceModal')?.classList.remove('hidden');
  });

  // Close buttons for modals
  document.querySelectorAll('.close-modal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-container');
      if (modal) modal.classList.add('hidden');
    });
  });
}

function initSearchAndFilters() {
  const projSearch = document.getElementById('adminProjectSearch');
  if (projSearch) {
    projSearch.addEventListener('input', (e) => {
      renderProjectsTable(e.target.value);
    });
  }

  const mobileSidebarBtn = document.getElementById('toggleAdminSidebar');
  const sidebar = document.getElementById('adminSidebar');
  if (mobileSidebarBtn && sidebar) {
    mobileSidebarBtn.addEventListener('click', () => {
      sidebar.classList.toggle('hidden');
    });
  }
}

// ----------------------------------------------------
// ENTRY POINT GUARD
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  requireAdminAuth((user) => {
    const adminEmailDisplay = document.getElementById('adminEmailDisplay');
    if (adminEmailDisplay && user) adminEmailDisplay.textContent = user.email;
    initAdminPanel();
  });
});
