const roots = document.querySelectorAll('[data-location-selects]');

const fillOptions = (select, items, placeholder) => {
  select.replaceChildren();

  const first = document.createElement('option');
  first.value = '';
  first.textContent = placeholder;
  select.appendChild(first);

  items.forEach((item) => {
    const option = document.createElement('option');
    option.value = String(item.id);
    option.textContent = item.name;
    select.appendChild(option);
  });

  select.disabled = items.length === 0;
};

// Deja el select vacío y deshabilitado, con el texto de "primero elige...".
const clearSelect = (select) => {
  fillOptions(select, [], select.dataset.placeholderEmpty);
};

roots.forEach((root) => {
  const countrySelect = root.querySelector('[data-location-country]');
  const departmentSelect = root.querySelector('[data-location-department]');
  const citySelect = root.querySelector('[data-location-city]');
  const errorBox = root.querySelector('[data-location-error]');
  const apiBase = root.dataset.apiBase || '/api';

  if (!countrySelect || !departmentSelect || !citySelect) {
    return;
  }

  // Cada select guarda cuál fue su última petición; si el usuario cambia de
  // opción rápido, la respuesta atrasada se descarta.
  const lastRequest = new Map();

  const showError = (message) => {
    if (errorBox) {
      errorBox.textContent = message || '';
      errorBox.hidden = !message;
    }
  };

  const loadOptions = async (select, url) => {
    const requestId = (lastRequest.get(select) || 0) + 1;
    lastRequest.set(select, requestId);

    showError('');
    fillOptions(select, [], 'Cargando...');
    select.setAttribute('aria-busy', 'true');

    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const items = await response.json();

      if (lastRequest.get(select) !== requestId) {
        return;
      }

      fillOptions(select, items, select.dataset.placeholder);
    } catch {
      if (lastRequest.get(select) !== requestId) {
        return;
      }

      clearSelect(select);
      showError('No se pudieron cargar las opciones. Intenta de nuevo.');
    } finally {
      if (lastRequest.get(select) === requestId) {
        select.removeAttribute('aria-busy');
      }
    }
  };

  // Invalida cualquier petición pendiente del select y lo vacía.
  const resetSelect = (select) => {
    lastRequest.set(select, (lastRequest.get(select) || 0) + 1);
    select.removeAttribute('aria-busy');
    clearSelect(select);
  };

  countrySelect.addEventListener('change', () => {
    // Cambiar el país limpia departamento y ciudad.
    resetSelect(departmentSelect);
    resetSelect(citySelect);
    showError('');

    if (countrySelect.value) {
      loadOptions(
        departmentSelect,
        `${apiBase}/countries/${encodeURIComponent(countrySelect.value)}/departments`
      );
    }
  });

  departmentSelect.addEventListener('change', () => {
    // Cambiar el departamento limpia la ciudad.
    resetSelect(citySelect);
    showError('');

    if (departmentSelect.value) {
      loadOptions(
        citySelect,
        `${apiBase}/departments/${encodeURIComponent(departmentSelect.value)}/cities`
      );
    }
  });
});
