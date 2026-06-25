const FUNCTION_URL =
  'https://contact-form-function-622762256755.europe-west1.run.app';

const form = document.getElementById('contactForm');
const responseBox = document.getElementById('responseBox');
const submitButton = document.getElementById('submitButton');

function showMessage(type, message) {
  responseBox.className = `response-box ${type}`;
  responseBox.textContent = message;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    message: document.getElementById('message').value.trim(),
  };

  submitButton.disabled = true;
  submitButton.textContent = 'Slanje u toku...';

  try {
    const response = await fetch(FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });

    const result = await response.json();

    if (response.ok && result.success) {
      showMessage('success', result.message || 'Poruka je uspešno poslata.');
      form.reset();
    } else {
      const errors = result.errors ? result.errors.join(' ') : '';
      showMessage(
        'error',
        `${result.message || 'Došlo je do greške pri slanju poruke.'} ${errors}`,
      );
    }
  } catch (error) {
    showMessage(
      'error',
      'Nije moguće povezati se sa serverless funkcijom. Proverite da li je funkcija pokrenuta.',
    );
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Pošalji poruku';
  }
});
