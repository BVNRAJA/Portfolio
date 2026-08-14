// Public Contact Form Handler
import { db, isFirebaseConfigured } from './firebase-config.js';
import { ref, push } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { showToast } from './portfolio.js';

export function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('contactSubmitBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName')?.value.trim();
    const email = document.getElementById('contactEmail')?.value.trim();
    const phone = document.getElementById('contactPhone')?.value.trim() || 'N/A';
    const subject = document.getElementById('contactSubject')?.value.trim() || 'General Inquiry';
    const message = document.getElementById('contactMessage')?.value.trim();

    // Validation
    if (!name || !email || !message) {
      showToast('Please fill out all required fields (Name, Email, Message).', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i> Sending...`;
    }

    const payload = {
      name,
      email,
      phone,
      subject,
      message,
      date: new Date().toISOString(),
      read: false
    };

    if (isFirebaseConfigured() && db) {
      try {
        const messagesRef = ref(db, 'contactMessages');
        await push(messagesRef, payload);
        showToast('Thank you! Your message has been sent successfully.', 'success');
        form.reset();
      } catch (err) {
        console.error("Error submitting contact form:", err);
        showToast('Failed to send message via database. Please try contacting directly via email.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<i class="fas fa-paper-plane mr-2"></i> Send Message`;
        }
      }
    } else {
      // Fallback demo mode when Firebase config is pending setup
      setTimeout(() => {
        showToast('Demo Mode: Message recorded locally! Configure Firebase credentials in js/firebase-config.js to persist messages live.', 'info');
        form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<i class="fas fa-paper-plane mr-2"></i> Send Message`;
        }
      }, 800);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
});
