// main.js - Interacciones, validación y microinteracciones

document.addEventListener('DOMContentLoaded', () => {
  // --- Smooth scroll para navegación ---
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Reveal on scroll con IntersectionObserver ---
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.card, .hero, section').forEach(el => revealObserver.observe(el));

  // --- Form validation + microinteracciones ---
  const form = document.querySelector('.contact-form');
  if (!form) return;

  const nameInput = form.querySelector('#name');
  const emailInput = form.querySelector('#email');
  const phoneInput = form.querySelector('#phone');
  const messageInput = form.querySelector('#message');
  const submitBtn = form.querySelector('.btn-submit');

  // small helper para mostrar errores
  function setError(input, msg) {
    let error = input.parentElement.querySelector('.error-msg');
    if (!error) {
      error = document.createElement('div');
      error.className = 'error-msg';
      input.parentElement.appendChild(error);
    }
    error.textContent = msg;
    input.setAttribute('aria-invalid', 'true');
  }

  function clearError(input) {
    const error = input.parentElement.querySelector('.error-msg');
    if (error) error.remove();
    input.removeAttribute('aria-invalid');
  }

  function validateEmail(email) {
    // validación prudente: RFC-complete es compleja, usamos una razonable
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    // permite +, espacios, paréntesis, guiones y dígitos, 7-18 caracteres útiles
    const cleaned = phone.replace(/[\s()\-+.]/g, '');
    return /^[0-9]{7,18}$/.test(cleaned);
  }

  function validate() {
    let ok = true;

    if (!nameInput.value.trim()) {
      setError(nameInput, 'El nombre es obligatorio.');
      ok = false;
    } else clearError(nameInput);

    if (!validateEmail(emailInput.value.trim())) {
      setError(emailInput, 'Ingresá un email válido.');
      ok = false;
    } else clearError(emailInput);

    if (!validatePhone(phoneInput.value.trim())) {
      setError(phoneInput, 'Ingresá un teléfono válido (solo números, o con + y guiones).');
      ok = false;
    } else clearError(phoneInput);

    if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
      setError(messageInput, 'La consulta debe tener al menos 10 caracteres.');
      ok = false;
    } else clearError(messageInput);

    return ok;
  }

  // validación en tiempo real (debounced)
  let debounceTimer;
  form.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      validate();
    }, 300);
  });

  // alerta accesible para mensajes de resultado
  function showAlert(message, success = true) {
    let alert = document.querySelector('.form-alert');
    if (!alert) {
      alert = document.createElement('div');
      alert.className = 'form-alert';
      alert.setAttribute('role', 'status');
      alert.setAttribute('aria-live', 'polite');
      form.prepend(alert);
    }
    alert.textContent = message;
    alert.style.border = success ? '1px solid rgba(107,183,255,0.6)' : '1px solid rgba(255,100,100,0.8)';
    alert.style.background = success ? 'rgba(11,20,28,0.6)' : 'rgba(28,10,10,0.6)';

    // auto-dismiss
    setTimeout(() => {
      if (alert) alert.remove();
    }, 6000);
  }

  // submit -> simulamos envío y mostramos resultado
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validate()) {
      showAlert('Revisá los campos en rojo antes de enviar.', false);
      return;
    }

    // desactivar botón y mostrar feedback
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    // Si querés integrar EmailJS / Formspree / tu API, reemplazá esta sección por una llamada fetch o emailjs.send
    // Ejemplo (comentado):
    // emailjs.send('service_id', 'template_id', { name: nameInput.value, email: emailInput.value, phone: phoneInput.value, message: messageInput.value })
    //   .then(() => { /* éxito */ }).catch(() => { /* error */ });

    // Simulación de envío (reemplazable)
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar Consulta';
      form.reset();
      showAlert('Tu consulta fue enviada. ¡Te respondo pronto!');
    }, 900);
  });

  // --- Microinteracción: foco y sombra en inputs ---
  form.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('focus', () => input.classList.add('focused'));
    input.addEventListener('blur', () => input.classList.remove('focused'));
  });

});

/* NOTAS sobre integración real:
   - Para enviar emails reales sin backend podés usar EmailJS (https://www.emailjs.com/)
     o Formspree (https://formspree.io/) y reemplazar la sección de fetch simulada.
   - Si preferís que te prepare el archivo PHP+mail or la integración con EmailJS, lo hago y lo configuro. */
