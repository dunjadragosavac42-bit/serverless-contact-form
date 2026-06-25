const functions = require('@google-cloud/functions-framework');

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

functions.http('contactFormHandler', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Dozvoljena je samo POST metoda.',
    });
  }

  const body = req.body || {};
  const name = body.name;
  const email = body.email;
  const message = body.message;

  const errors = [];

  if (!name || typeof name !== 'string' || name.trim() === '') {
    errors.push('Polje name je obavezno.');
  }

  if (!email || typeof email !== 'string' || email.trim() === '') {
    errors.push('Polje email je obavezno.');
  } else if (!isValidEmail(email.trim())) {
    errors.push('Email adresa nije u ispravnom formatu.');
  }

  if (!message || typeof message !== 'string' || message.trim() === '') {
    errors.push('Polje message je obavezno.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Podaci iz kontakt forme nisu ispravni.',
      errors: errors,
    });
  }

  console.log('Primljen je validan zahtev kontakt forme.');

  return res.status(200).json({
    success: true,
    message: 'Poruka je uspešno primljena.',
    receivedData: {
      name: name.trim(),
      email: email.trim(),
    },
  });
});
